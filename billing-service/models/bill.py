from pydantic import BaseModel
from typing import List

class BillItem(BaseModel):
	item_id: str
	name: str
	quantity: float
	price_per_unit: float
	subtotal: float

class Bill(BaseModel):
	bill_id: str
	order_id: str
	customer_id: str
	customer_name: str
	discount_percentage: float
	total_before_discount: float
	discount_amount: float
	total_amount: float
	items: List[BillItem]
	created_at: str