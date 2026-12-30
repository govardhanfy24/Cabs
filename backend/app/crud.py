import math
import random
from sqlalchemy.orm import Session
from . import models, schemas

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in kilometers using Haversine formula"""
    R = 6371.0 # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2) ** 2)
    c = 2 * math.asin(math.sqrt(a))
    return round(R * c, 2)

def seed_pricing_rules(db: Session):
    rules = [
        {"vehicle_type": "bike", "base_fare": 20.0, "per_km_rate": 8.0, "per_minute_rate": 1.0, "surge_multiplier": 1.0},
        {"vehicle_type": "auto", "base_fare": 35.0, "per_km_rate": 14.0, "per_minute_rate": 1.5, "surge_multiplier": 1.0},
        {"vehicle_type": "cab", "base_fare": 60.0, "per_km_rate": 22.0, "per_minute_rate": 2.5, "surge_multiplier": 1.0},
    ]
    for r in rules:
        existing = db.query(models.PricingRule).filter(models.PricingRule.vehicle_type == r["vehicle_type"]).first()
        if not existing:
            db.add(models.PricingRule(**r))
    db.commit()

    # Seed mock drivers if none exist
    if db.query(models.Driver).count() == 0:
        mock_drivers = [
            {"name": "Ramesh Kumar", "phone": "9876543210", "vehicle_type": "bike", "vehicle_number": "KA-01-HH-1234", "lat": 12.9716, "lng": 77.5946},
            {"name": "Suresh Gowda", "phone": "9876543211", "vehicle_type": "auto", "vehicle_number": "KA-02-AA-5678", "lat": 12.9750, "lng": 77.6000},
            {"name": "Anand Rao", "phone": "9876543212", "vehicle_type": "cab", "vehicle_number": "KA-03-CC-9999", "lat": 12.9680, "lng": 77.5900},
            {"name": "Priya Sharma", "phone": "9876543213", "vehicle_type": "bike", "vehicle_number": "KA-04-BB-4321", "lat": 12.9730, "lng": 77.5920},
        ]
        for md in mock_drivers:
            user = models.User(name=md["name"], phone=md["phone"], role="driver")
            db.add(user)
            db.commit()
            db.refresh(user)
            driver = models.Driver(
                user_id=user.id,
                vehicle_type=md["vehicle_type"],
                vehicle_number=md["vehicle_number"],
                current_lat=md["lat"],
                current_lng=md["lng"],
                is_online=True,
                rating=4.9
            )
            db.add(driver)
        db.commit()

def authenticate_user(db: Session, data: schemas.UserLogin):
    user = db.query(models.User).filter(models.User.phone == data.phone).first()
    if not user:
        user = models.User(name=data.name, phone=data.phone, role=data.role)
        db.add(user)
        db.commit()
        db.refresh(user)
        if data.role == "driver":
            driver = models.Driver(
                user_id=user.id,
                vehicle_type=data.vehicle_type or "bike",
                vehicle_number=data.vehicle_number or f"KA-01-XX-{random.randint(1000, 9999)}",
                current_lat=12.9716,
                current_lng=77.5946,
                is_online=True,
                rating=4.9
            )
            db.add(driver)
            db.commit()
    return user

def get_estimates(db: Session, req: schemas.EstimateRequest):
    distance = calculate_distance(req.pickup_lat, req.pickup_lng, req.drop_lat, req.drop_lng)
    # average speed 30 km/h -> duration in mins
    duration = round((distance / 30.0) * 60, 1)
    if duration < 2.0:
        duration = 3.0

    rules = db.query(models.PricingRule).all()
    estimates = []
    for rule in rules:
        fare = rule.base_fare + (distance * rule.per_km_rate) + (duration * rule.per_minute_rate)
        fare = round(fare * rule.surge_multiplier, 2)
        estimates.append(schemas.VehicleEstimate(
            vehicle_type=rule.vehicle_type,
            distance_km=distance,
            duration_min=duration,
            estimated_price=fare,
            base_fare=rule.base_fare,
            per_km_rate=rule.per_km_rate
        ))

    return {
        "distance_km": distance,
        "duration_min": duration,
        "estimates": estimates
    }

def create_ride(db: Session, req: schemas.RideBookRequest):
    estimates = get_estimates(db, schemas.EstimateRequest(
        pickup_lat=req.pickup_lat, pickup_lng=req.pickup_lng,
        drop_lat=req.drop_lat, drop_lng=req.drop_lng
    ))

    est_price = 100.0
    for est in estimates["estimates"]:
        if est.vehicle_type == req.vehicle_type:
            est_price = est.estimated_price
            break

    otp = str(random.randint(1000, 9999))

    # Find nearest available driver for this vehicle type
    driver = db.query(models.Driver).filter(
        models.Driver.vehicle_type == req.vehicle_type,
        models.Driver.is_online == True
    ).first()

    ride = models.Ride(
        customer_id=req.customer_id,
        driver_id=driver.id if driver else None,
        pickup_address=req.pickup_address,
        pickup_lat=req.pickup_lat,
        pickup_lng=req.pickup_lng,
        drop_address=req.drop_address,
        drop_lat=req.drop_lat,
        drop_lng=req.drop_lng,
        vehicle_type=req.vehicle_type,
        estimated_distance_km=estimates["distance_km"],
        estimated_duration_min=estimates["duration_min"],
        estimated_price=est_price,
        status="accepted" if driver else "requested",
        otp=otp
    )
    db.add(ride)
    db.commit()
    db.refresh(ride)
    return ride
