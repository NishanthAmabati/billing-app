from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from services.api import ApiService
import httpx

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    #allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_service = ApiService()

@app.post("/customers/")
async def create_customer(data: dict):
    try:
        return api_service.create_customer(data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/customers/")
async def list_customers():
    return api_service.list_customers()

@app.get("/customers/{customer_id}")
async def get_customer(customer_id: str):
    customer = api_service.get_customer(customer_id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer

@app.post("/items/")
async def create_item(data: dict):
    try:
        return api_service.create_item(data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/items/")
async def list_items():
    return api_service.list_items()

@app.get("/items/{item_id}")
async def get_item(item_id: str):
    item = api_service.get_item(item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item

@app.post("/orders/")
async def create_order(data: dict):
    try:
        return api_service.create_order(data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/orders/")
async def list_orders():
    return api_service.list_orders()

@app.get("/orders/{order_id}")
async def get_order(order_id: str):
    order = api_service.get_order(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@app.post("/bills/{order_id}")
async def create_bill(order_id: str):
    async with httpx.AsyncClient() as client:
        response = await client.post(f"http://localhost:8001/bills/{order_id}")
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail="Failed to create bill")
        return response.json()

@app.get("/bills/")
async def get_bills():
    async with httpx.AsyncClient() as client:
        response = await client.get("http://localhost:8001/bills/")
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail="Failed to fetch bills")
        return response.json()

@app.get("/bills/{bill_id}")
async def get_bill(bill_id: str):
    bill = api_service.get_bill(bill_id)
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")
    return bill

@app.get("/bills/{bill_id}/pdf")
async def generate_bill_pdf(bill_id: str):
    async with httpx.AsyncClient() as client:
        response = await client.get(f"http://localhost:8001/bills/{bill_id}/pdf")
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail=f"Failed to generate PDF: {response.text}")
        headers = {
            'Content-Disposition': f'attachment; filename="bill_{bill_id}.pdf"',
            'Content-Type': 'application/pdf'
        }
        return StreamingResponse(response.iter_bytes(), headers=headers)