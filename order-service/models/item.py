from pydantic import BaseModel

class ItemCreate(BaseModel):
    name: str
    price_per_unit: float

class Item(BaseModel):
    item_id: str
    name: str
    price_per_unit: float