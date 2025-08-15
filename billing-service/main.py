from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from models.bill import Bill, BillItem
from services.db import DatabaseService
import requests
from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.enums import TA_LEFT, TA_RIGHT, TA_CENTER
import datetime

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    #allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

db_service = DatabaseService()

@app.get("/bills/")
async def list_bills():
    bills = db_service.list_bills()
    if not bills:
        raise HTTPException(status_code=404, detail="No bills found")
    return bills

@app.post("/bills/{order_id}", response_model=Bill)
async def create_bill(order_id: str):
    # Fetch order from Order Service
    response = requests.get(f"http://localhost:8000/orders/{order_id}")
    if response.status_code != 200:
        raise HTTPException(status_code=404, detail="Order not found")
    order = response.json()

    # Fetch customer
    response = requests.get(f"http://localhost:8000/customers/{order['customer_id']}")
    if response.status_code != 200:
        raise HTTPException(status_code=404, detail="Customer not found")
    customer = response.json()

    # Calculate bill
    bill_items = []
    total_before_discount = 0
    for item in order["items"]:
        # Fetch item details
        response = requests.get(f"http://localhost:8000/items/{item['item_id']}")
        if response.status_code != 200:
            raise HTTPException(status_code=404, detail=f"Item {item['item_id']} not found")
        item_data = response.json()
        subtotal = item["quantity"] * item_data["price_per_unit"]
        total_before_discount += subtotal
        bill_items.append(BillItem(
            item_id=item["item_id"],
            name=item_data["name"],
            quantity=item["quantity"],
            price_per_unit=item_data["price_per_unit"],
            subtotal=subtotal
        ))

    discount_percentage = customer["discount_percentage"]
    discount_amount = total_before_discount * (discount_percentage / 100)
    total_amount = total_before_discount - discount_amount

    bill = Bill(
        bill_id=db_service.generate_uuid(),
        order_id=order["order_id"],
        customer_id=order["customer_id"],
        customer_name=customer["name"],
        discount_percentage=discount_percentage,
        total_before_discount=total_before_discount,
        discount_amount=discount_amount,
        total_amount=total_amount,
        items=bill_items,
        created_at=datetime.datetime.utcnow().isoformat()
    )
    db_service.create_bill(bill.dict())
    return bill

@app.get("/bills/{bill_id}", response_model=Bill)
async def get_bill(bill_id: str):
    bill_data = db_service.get_bill(bill_id)
    if not bill_data:
        raise HTTPException(status_code=404, detail="Bill not found")
    try:
        return Bill(**bill_data)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Invalid bill data: {str(e)}")

@app.get("/bills/{bill_id}/pdf")
async def generate_bill_pdf(bill_id: str):
    #logger.info(f"Generating PDF for bill_id: {bill_id}")
    bill_data = db_service.get_bill(bill_id)
    if not bill_data:
        #logger.error(f"Bill not found for bill_id: {bill_id}")
        raise HTTPException(status_code=404, detail="Bill not found")

    try:
        bill = Bill(**bill_data)
    except Exception as e:
        #logger.error(f"Failed to parse bill data: {e}")
        raise HTTPException(status_code=422, detail=f"Invalid bill data: {str(e)}")

    # Create PDF in memory
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, leftMargin=0.75*inch, rightMargin=0.75*inch, topMargin=0.75*inch, bottomMargin=0.75*inch)

    # --- Brand Colors from Logo ---
    BRAND_REDDISH_BROWN = colors.HexColor('#8B2936')
    BRAND_ORANGE = colors.HexColor('#E76F51')
    
    # --- Custom styles for an elegant look ---
    base_style = ParagraphStyle(
        name='BaseStyle',
        fontName='Helvetica',
        fontSize=10,
        leading=12,
        spaceAfter=6,
        textColor=colors.black
    )
    header_style = ParagraphStyle(
        parent=base_style,
        name='Header',
        fontName='Helvetica-Bold',
        fontSize=24,
        textColor=BRAND_REDDISH_BROWN,
        alignment=TA_CENTER,
        spaceAfter=0
    )
    subheader_style = ParagraphStyle(
        parent=base_style,
        name='Subheader',
        fontName='Helvetica-Bold',
        fontSize=14,
        textColor=colors.black,
        spaceAfter=10
    )
    centered_courier_style = ParagraphStyle(
        parent=base_style,
        name='CenteredCourierStyle',
        fontName='Courier',
        fontSize=12,
        textColor=colors.black,
        alignment=TA_CENTER,
        spaceAfter=5
    )
    label_style = ParagraphStyle(
        parent=base_style,
        name='Label',
        fontName='Helvetica-Bold',
        fontSize=10,
        textColor=colors.HexColor('#6B7280'),
        spaceAfter=4
    )
    value_style = ParagraphStyle(
        parent=base_style,
        name='Value',
        fontName='Helvetica',
        fontSize=12,
        textColor=colors.black,
        spaceAfter=4
    )
    item_name_style = ParagraphStyle(
        parent=base_style,
        name='ItemName',
        fontName='Helvetica-Bold',
        fontSize=12,
        textColor=colors.black,
        spaceAfter=2
    )
    item_detail_style = ParagraphStyle(
        parent=base_style,
        name='ItemDetail',
        fontName='Helvetica',
        fontSize=10,
        textColor=colors.HexColor('#6B7280'),
        spaceAfter=4
    )
    total_label_style = ParagraphStyle(
        parent=base_style,
        name='TotalLabel',
        fontName='Helvetica-Bold',
        fontSize=14,
        textColor=colors.HexColor('#6B7280'),
        alignment=TA_RIGHT
    )
    total_value_style = ParagraphStyle(
        parent=base_style,
        name='TotalValue',
        fontName='Helvetica-Bold',
        fontSize=18,
        textColor=BRAND_REDDISH_BROWN,
        alignment=TA_RIGHT
    )
    discount_value_style = ParagraphStyle(
        parent=base_style,
        name='DiscountValue',
        fontName='Helvetica-Bold',
        fontSize=14,
        textColor=colors.HexColor('#DC2626'),
        alignment=TA_RIGHT
    )

    # --- Build PDF content ---
    elements = []

    # Header with company info
    header_data = [[Paragraph("ShreeDhari Organics", header_style)]]
    header_table = Table(header_data, colWidths=[6.5*inch])
    header_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F5F8F2')), # Light greenish-grey background
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 20),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 20),
    ]))
    elements.append(header_table)
    elements.append(Spacer(1, 0.4 * inch))

    # Bill and Order IDs centered with Courier font
    elements.append(Paragraph(f"Bill # {bill.bill_id}", centered_courier_style))
    elements.append(Paragraph(f"Order # {bill.order_id}", centered_courier_style))
    elements.append(Spacer(1, 0.5 * inch))

    # Customer and Date Info
    info_table_data = [
        [Paragraph("Customer Name", label_style), Paragraph("Bill Date", label_style)],
        [Paragraph(bill.customer_name, subheader_style),
         Paragraph(datetime.datetime.strptime(bill.created_at, '%Y-%m-%dT%H:%M:%S.%f').strftime('%B %d, %Y'), subheader_style)]
    ]
    info_table = Table(info_table_data, colWidths=[3.25*inch, 3.25*inch])
    info_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 5),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
    ]))
    elements.append(info_table)
    elements.append(Spacer(1, 0.5 * inch))

    # Order Items Section
    elements.append(Paragraph("Order Items", subheader_style))
    elements.append(Spacer(1, 0.1 * inch))

    item_table_data = [[
        Paragraph("Item Description", label_style),
        Paragraph("Price", label_style),
        Paragraph("Qty", label_style),
        Paragraph("Total", label_style)
    ]]
    for item in bill.items:
        item_table_data.append([
            Paragraph(item.name, item_name_style),
            Paragraph(f"INR {item.price_per_unit:.2f}", item_detail_style),
            Paragraph(str(item.quantity), item_detail_style),
            Paragraph(f"INR {item.subtotal:.2f}", value_style)
        ])

    # Adjusted column widths to prevent crowding and improve spacing
    item_table = Table(item_table_data, colWidths=[3.25*inch, 1.25*inch, 0.75*inch, 1.25*inch])
    item_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#F3F4F6')),
        ('LINEBELOW', (0, 0), (-1, 0), 1, colors.HexColor('#E5E7EB')),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (0, 0), (-1, -1), 10),
        ('RIGHTPADDING', (0, 0), (-1, -1), 10),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('ALIGN', (1, 0), (-1, -1), 'RIGHT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold')
    ]))
    elements.append(item_table)
    elements.append(Spacer(1, 0.5 * inch))

    # Discount and Total section
    total_data = [
        [Paragraph("Total Before Discount", total_label_style), Paragraph(f"INR {bill.total_before_discount:.2f}", discount_value_style)],
        [Paragraph(f"Discount ({bill.discount_percentage}%)", total_label_style), Paragraph(f"-INR {bill.discount_amount:.2f}", discount_value_style)],
        [Paragraph("Total Amount", total_label_style), Paragraph(f"INR {bill.total_amount:.2f}", total_value_style)]
    ]
    total_table = Table(total_data, colWidths=[4.5*inch, 2*inch])
    total_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('LINEABOVE', (0, 2), (-1, 2), 1.5, BRAND_REDDISH_BROWN),
    ]))
    elements.append(total_table)

    # Build PDF
    doc.build(elements)
    buffer.seek(0)

    # Return as downloadable file
    headers = {
        'Content-Disposition': f'attachment; filename="bill_{bill.bill_id}.pdf"',
        'Content-Type': 'application/pdf'
    }
    return StreamingResponse(buffer, headers=headers)