from pydantic import BaseModel
from typing import List

class OrderItem(BaseModel):
    item_id: str
    quantity: float

class OrderCreate(BaseModel):
    customer_id: str
    items: List[OrderItem]

class Order(BaseModel):
    order_id: str
    customer_id: str
    items: List[OrderItem]
    created_at: str