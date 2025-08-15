from fastapi import FastAPI, HTTPException
from models.customer import Customer, CustomerCreate
from models.item import Item, ItemCreate
from models.order import Order, OrderCreate
from services.db import DatabaseService
from fastapi.middleware.cors import CORSMiddleware
import datetime

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    #allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

db_service = DatabaseService()

@app.post("/customers/", response_model=Customer)
async def create_customer(customer: CustomerCreate):
    customer_dict = customer.dict()
    customer_id = db_service.create_customer(customer_dict)
    customer_dict["customer_id"] = customer_id
    return customer_dict

@app.get("/customers/{customer_id}", response_model=Customer)
async def get_customer(customer_id: str):
    customer = db_service.get_customer(customer_id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer

@app.get("/customers/", response_model=list[Customer])
async def list_customers():
    return db_service.list_customers()

@app.post("/items/", response_model=Item)
async def create_item(item: ItemCreate):
    item_dict = item.dict()
    item_id = db_service.create_item(item_dict)
    item_dict["item_id"] = item_id
    return item_dict

@app.get("/items/{item_id}", response_model=Item)
async def get_item(item_id: str):
    item = db_service.get_item(item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item

@app.get("/items/", response_model=list[Item])
async def list_items():
    return db_service.list_items()

@app.post("/orders/", response_model=Order)
async def create_order(order: OrderCreate):
    if not db_service.get_customer(order.customer_id):
        raise HTTPException(status_code=404, detail="Customer not found")
    for item in order.items:
        if not db_service.get_item(item.item_id):
            raise HTTPException(status_code=404, detail=f"Item {item.item_id} not found")
    order_dict = order.dict()
    order_dict["order_id"] = db_service.generate_uuid()
    order_dict["created_at"] = datetime.datetime.utcnow().isoformat()
    order_id = db_service.create_order(order_dict)
    order_dict["order_id"] = order_id
    return order_dict

@app.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str):
    order = db_service.get_order(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@app.get("/orders/", response_model=list[Order])
async def list_orders():
    return db_service.list_orders()