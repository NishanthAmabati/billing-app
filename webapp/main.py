from fastapi import FastAPI, Request, Form
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse, RedirectResponse
from services.api import ApiService

app = FastAPI()
templates = Jinja2Templates(directory="templates")
api_service = ApiService()

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/customers/", response_class=HTMLResponse)
async def list_customers(request: Request):
    customers = api_service.list_customers()
    return templates.TemplateResponse("customers.html", {"request": request, "customers": customers})

@app.post("/customers/", response_class=HTMLResponse)
async def create_customer(request: Request, name: str = Form(...), discount_percentage: float = Form(...)):
    api_service.create_customer({"name": name, "discount_percentage": discount_percentage})
    return RedirectResponse(url="/customers/", status_code=303)

@app.get("/items/", response_class=HTMLResponse)
async def list_items(request: Request):
    items = api_service.list_items()
    return templates.TemplateResponse("items.html", {"request": request, "items": items})

@app.post("/items/", response_class=HTMLResponse)
async def create_item(request: Request, name: str = Form(...), price_per_unit: float = Form(...)):
    api_service.create_item({"name": name, "price_per_unit": price_per_unit})
    return RedirectResponse(url="/items/", status_code=303)

@app.get("/orders/", response_class=HTMLResponse)
async def list_orders(request: Request):
    orders = api_service.list_orders()
    customers = api_service.list_customers()
    items = api_service.list_items()
    return templates.TemplateResponse("orders.html", {"request": request, "orders": orders, "customers": customers, "items": items})

@app.post("/orders/", response_class=HTMLResponse)
async def create_order(request: Request, customer_id: str = Form(...), item_ids: list[str] = Form(...), quantities: list[int] = Form(...)):
    items = [{"item_id": item_id, "quantity": qty} for item_id, qty in zip(item_ids, quantities) if qty > 0]
    api_service.create_order({"customer_id": customer_id, "items": items})
    return RedirectResponse(url="/orders/", status_code=303)

@app.get("/bills/", response_class=HTMLResponse)
async def list_bills(request: Request):
    bills = api_service.list_bills()
    orders = api_service.list_orders()
    return templates.TemplateResponse("bills.html", {"request": request, "bills": bills, "orders": orders})

@app.post("/bills/{order_id}", response_class=HTMLResponse)
async def create_bill(request: Request, order_id: str):
    api_service.create_bill(order_id)
    return RedirectResponse(url="/bills/", status_code=303)