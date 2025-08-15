from pymongo import MongoClient
import uuid

class DatabaseService:
    def __init__(self):
        self.client = MongoClient("mongodb://localhost:27017")
        self.db = self.client["items_db"]
        self.customers_collection = self.db["customers"]
        self.items_collection = self.db["items"]
        self.orders_collection = self.db["orders"]

    def generate_uuid(self) -> str:
        return str(uuid.uuid4())

    def create_customer(self, customer: dict) -> str:
        customer["customer_id"] = self.generate_uuid()
        self.customers_collection.insert_one(customer)
        return customer["customer_id"]

    def get_customer(self, customer_id: str) -> dict:
        customer = self.customers_collection.find_one({"customer_id": customer_id})
        if customer:
            return {k: v for k, v in customer.items() if k != "_id"}
        return None

    def list_customers(self) -> list:
        return [{k: v for k, v in doc.items() if k != "_id"} for doc in self.customers_collection.find()]

    def create_item(self, item: dict) -> str:
        item["item_id"] = self.generate_uuid()
        self.items_collection.insert_one(item)
        return item["item_id"]

    def get_item(self, item_id: str) -> dict:
        item = self.items_collection.find_one({"item_id": item_id})
        if item:
            return {k: v for k, v in item.items() if k != "_id"}
        return None

    def list_items(self) -> list:
        return [{k: v for k, v in doc.items() if k != "_id"} for doc in self.items_collection.find()]

    def create_order(self, order: dict) -> str:
        order["order_id"] = self.generate_uuid()
        self.orders_collection.insert_one(order)
        return order["order_id"]

    def get_order(self, order_id: str) -> dict:
        order = self.orders_collection.find_one({"order_id": order_id})
        if order:
            return {k: v for k, v in order.items() if k != "_id"}
        return None

    def list_orders(self) -> list:
        return [{k: v for k, v in doc.items() if k != "_id"} for doc in self.orders_collection.find()]