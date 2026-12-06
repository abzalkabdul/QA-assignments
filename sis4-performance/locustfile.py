"""
locustfile.py - workload model for SIS 4.

Mix (assumed, no analytics): 60% list, 30% detail, 10% report.
Think time: 0.5-1.5 s (average 1.0 s).

Run:  locust -f locustfile.py --host http://127.0.0.1:8000
"""
from locust import HttpUser, between, task


class ShopUser(HttpUser):
    wait_time = between(0.5, 1.5)

    @task(6)
    def list_items(self):
        self.client.get("/items", name="GET /items")

    @task(3)
    def view_item(self):
        self.client.get("/items/42", name="GET /items/[id]")

    @task(1)
    def report(self):
        # 10 s timeout: a slower answer counts as an error (failure)
        self.client.get("/report", name="GET /report", timeout=10)
