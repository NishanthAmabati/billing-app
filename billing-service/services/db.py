from pymongo import MongoClient
import uuid

class DatabaseService:
    def __init__(self):
        self.client = MongoClient("mongodb://localhost:27017")
        self.db = self.client["snacks_db"]
        self.bills_collection = self.db["bills"]

    def generate_uuid(self) -> str:
        return str(uuid.uuid4())

    def create_bill(self, bill: dict) -> str:
        bill["bill_id"] = self.generate_uuid()
        self.bills_collection.insert_one(bill)
        return bill["bill_id"]

    def get_bill(self, bill_id: str) -> dict:
        bill = self.bills_collection.find_one({"bill_id": bill_id})
        if bill:
            return {k: v for k, v in bill.items() if k != "_id"}
        return None

    def list_bills(self) -> list:
        return [{k: v for k, v in doc.items() if k != "_id"} for doc in self.bills_collection.find()]