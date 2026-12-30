from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    phone = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, nullable=True)
    role = Column(String, default="customer") # customer, driver, admin
    created_at = Column(DateTime, default=datetime.utcnow)

    driver_profile = relationship("Driver", back_populates="user", uselist=False)
    rides_as_customer = relationship("Ride", back_populates="customer", foreign_keys="Ride.customer_id")

class Driver(Base):
    __tablename__ = "drivers"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    vehicle_type = Column(String, nullable=False) # bike, auto, cab
    vehicle_number = Column(String, nullable=False)
    current_lat = Column(Float, default=12.9716)
    current_lng = Column(Float, default=77.5946)
    is_online = Column(Boolean, default=False)
    rating = Column(Float, default=4.8)

    user = relationship("User", back_populates="driver_profile")
    rides = relationship("Ride", back_populates="driver", foreign_keys="Ride.driver_id")

class PricingRule(Base):
    __tablename__ = "pricing_rules"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_type = Column(String, unique=True, nullable=False) # bike, auto, cab
    base_fare = Column(Float, nullable=False)
    per_km_rate = Column(Float, nullable=False)
    per_minute_rate = Column(Float, nullable=False)
    surge_multiplier = Column(Float, default=1.0)

class Ride(Base):
    __tablename__ = "rides"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    driver_id = Column(Integer, ForeignKey("drivers.id"), nullable=True)

    pickup_address = Column(String, nullable=False)
    pickup_lat = Column(Float, nullable=False)
    pickup_lng = Column(Float, nullable=False)

    drop_address = Column(String, nullable=False)
    drop_lat = Column(Float, nullable=False)
    drop_lng = Column(Float, nullable=False)

    vehicle_type = Column(String, nullable=False) # bike, auto, cab
    estimated_distance_km = Column(Float, nullable=False)
    estimated_duration_min = Column(Float, nullable=False)
    estimated_price = Column(Float, nullable=False)
    final_price = Column(Float, nullable=True)

    status = Column(String, default="requested") # requested, accepted, arrived, started, completed, cancelled
    otp = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    customer = relationship("User", back_populates="rides_as_customer", foreign_keys=[customer_id])
    driver = relationship("Driver", back_populates="rides", foreign_keys=[driver_id])
