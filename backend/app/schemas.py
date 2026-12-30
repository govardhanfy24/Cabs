from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class UserLogin(BaseModel):
    phone: str
    name: Optional[str] = "User"
    role: Optional[str] = "customer" # customer, driver
    vehicle_type: Optional[str] = None # required if driver
    vehicle_number: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    name: str
    phone: str
    email: Optional[str] = None
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

class DriverResponse(BaseModel):
    id: int
    user_id: int
    vehicle_type: str
    vehicle_number: str
    current_lat: float
    current_lng: float
    is_online: bool
    rating: float
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True

class EstimateRequest(BaseModel):
    pickup_lat: float
    pickup_lng: float
    drop_lat: float
    drop_lng: float

class VehicleEstimate(BaseModel):
    vehicle_type: str
    distance_km: float
    duration_min: float
    estimated_price: float
    base_fare: float
    per_km_rate: float

class EstimateResponse(BaseModel):
    distance_km: float
    duration_min: float
    estimates: List[VehicleEstimate]

class RideBookRequest(BaseModel):
    customer_id: int
    pickup_address: str
    pickup_lat: float
    pickup_lng: float
    drop_address: str
    drop_lat: float
    drop_lng: float
    vehicle_type: str

class RideResponse(BaseModel):
    id: int
    customer_id: int
    driver_id: Optional[int] = None
    pickup_address: str
    pickup_lat: float
    pickup_lng: float
    drop_address: str
    drop_lat: float
    drop_lng: float
    vehicle_type: str
    estimated_distance_km: float
    estimated_duration_min: float
    estimated_price: float
    final_price: Optional[float] = None
    status: str
    otp: str
    created_at: datetime
    customer: Optional[UserResponse] = None
    driver: Optional[DriverResponse] = None

    class Config:
        from_attributes = True

class DriverStatusUpdate(BaseModel):
    is_online: bool
    current_lat: float
    current_lng: float

class RideStatusUpdate(BaseModel):
    status: str # arrived, started, completed, cancelled
    otp: Optional[str] = None
