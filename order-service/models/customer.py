from pydantic import BaseModel

class CustomerCreate(BaseModel):
	name: str
	phone: str
	discount_percentage: float

class Customer(BaseModel):
	customer_id: str
	name: str
	phone: str
	discount_percentage: float