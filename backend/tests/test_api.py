from fastapi.testclient import TestClient
from app.main import app
from app.database import Base, engine, SessionLocal
from app import models

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert "Rapido Clone" in response.json()["message"]

def test_auth_login():
    response = client.post("/api/auth/login", json={
        "phone": "9998887776",
        "name": "Test Customer",
        "role": "customer"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["phone"] == "9998887776"
    assert data["role"] == "customer"

def test_estimate_and_book():
    # Login customer first
    res = client.post("/api/auth/login", json={"phone": "9998887776", "name": "Test Customer"})
    customer_id = res.json()["id"]

    # Estimate fare
    est_res = client.post("/api/rides/estimate", json={
        "pickup_lat": 12.9716,
        "pickup_lng": 77.5946,
        "drop_lat": 12.9352,
        "drop_lng": 77.6245
    })
    assert est_res.status_code == 200
    est_data = est_res.json()
    assert est_data["distance_km"] > 0
    assert len(est_data["estimates"]) >= 3

    # Book ride
    book_res = client.post("/api/rides/book", json={
        "customer_id": customer_id,
        "pickup_address": "Majestic, Bengaluru",
        "pickup_lat": 12.9716,
        "pickup_lng": 77.5946,
        "drop_address": "Koramangala, Bengaluru",
        "drop_lat": 12.9352,
        "drop_lng": 77.6245,
        "vehicle_type": "bike"
    })
    assert book_res.status_code == 200
    ride_data = book_res.json()
    assert ride_data["status"] in ["requested", "accepted"]
    assert "otp" in ride_data
