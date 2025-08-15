import requests

class ApiService:
    def __init__(self):
        self.order_service_url = "http://localhost:8000"
        self.billing_service_url = "http://localhost:8001"

    def create_customer(self, data: dict) -> dict:
        response = requests.post(f"{self.order_service_url}/customers/", json=data)
        if response.status_code == 200:
            return response.json()
        raise Exception(response.json().get("detail", "Error creating customer"))

    def get_customer(self, customer_id: str) -> dict:
        response = requests.get(f"{self.order_service_url}/customers/{customer_id}")
        return response.json() if response.status_code == 200 else None

    def list_customers(self) -> list:
        response = requests.get(f"{self.order_service_url}/customers/")
        return response.json() if response.status_code == 200 else []

    def create_item(self, data: dict) -> dict:
        response = requests.post(f"{self.order_service_url}/items/", json=data)
        if response.status_code == 200:
            return response.json()
        raise Exception(response.json().get("detail", "Error creating item"))

    def get_item(self, item_id: str) -> dict:
        response = requests.get(f"{self.order_service_url}/items/{item_id}")
        return response.json() if response.status_code == 200 else None

    def list_items(self) -> list:
        response = requests.get(f"{self.order_service_url}/items/")
        return response.json() if response.status_code == 200 else []

    def create_order(self, data: dict) -> dict:
        response = requests.post(f"{self.order_service_url}/orders/", json=data)
        if response.status_code == 200:
            return response.json()
        raise Exception(response.json().get("detail", "Error creating order"))

    def get_order(self, order_id: str) -> dict:
        response = requests.get(f"{self.order_service_url}/orders/{order_id}")
        return response.json() if response.status_code == 200 else None

    def list_orders(self) -> list:
        response = requests.get(f"{self.order_service_url}/orders/")
        return response.json() if response.status_code == 200 else []

    def create_bill(self, order_id: str) -> dict:
        response = requests.post(f"{self.billing_service_url}/bills/{order_id}")
        if response.status_code == 200:
            return response.json()
        raise Exception(response.json().get("detail", "Error creating bill"))

    def get_bill(self, bill_id: str) -> dict:
        response = requests.get(f"{self.billing_service_url}/bills/{bill_id}")
        return response.json() if response.status_code == 200 else None

    def list_bills(self) -> list:
        response = requests.get(f"{self.billing_service_url}/bills/")
        return response.json() if response.status_code == 200 else []