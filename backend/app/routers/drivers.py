from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import database, schemas, models

router = APIRouter(prefix="/api/drivers", tags=["Drivers"])

@router.get("/{driver_id}", response_model=schemas.DriverResponse)
def get_driver(driver_id: int, db: Session = Depends(database.get_db)):
    driver = db.query(models.Driver).filter(models.Driver.id == driver_id).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    return driver

@router.patch("/{driver_id}/status", response_model=schemas.DriverResponse)
def update_driver_status(driver_id: int, req: schemas.DriverStatusUpdate, db: Session = Depends(database.get_db)):
    driver = db.query(models.Driver).filter(models.Driver.id == driver_id).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    driver.is_online = req.is_online
    driver.current_lat = req.current_lat
    driver.current_lng = req.current_lng
    db.commit()
    db.refresh(driver)
    return driver

@router.get("/{driver_id}/requests", response_model=List[schemas.RideResponse])
def get_driver_requests(driver_id: int, db: Session = Depends(database.get_db)):
    driver = db.query(models.Driver).filter(models.Driver.id == driver_id).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")

    # Return requested rides matching vehicle type or rides assigned to this driver
    rides = db.query(models.Ride).filter(
        ((models.Ride.status == "requested") & (models.Ride.vehicle_type == driver.vehicle_type)) |
        ((models.Ride.driver_id == driver_id) & (models.Ride.status.in_([
            "accepted", "arrived", "started"
        ])))
    ).all()
    return rides

@router.post("/{driver_id}/rides/{ride_id}/accept", response_model=schemas.RideResponse)
def accept_ride(driver_id: int, ride_id: int, db: Session = Depends(database.get_db)):
    driver = db.query(models.Driver).filter(models.Driver.id == driver_id).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    ride = db.query(models.Ride).filter(models.Ride.id == ride_id).first()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found")
    if ride.status != "requested":
        raise HTTPException(status_code=400, detail="Ride is no longer available")

    ride.driver_id = driver_id
    ride.status = "accepted"
    db.commit()
    db.refresh(ride)
    return ride

@router.patch("/{driver_id}/rides/{ride_id}/status", response_model=schemas.RideResponse)
def update_ride_status(driver_id: int, ride_id: int, req: schemas.RideStatusUpdate, db: Session = Depends(database.get_db)):
    ride = db.query(models.Ride).filter(models.Ride.id == ride_id, models.Ride.driver_id == driver_id).first()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found for this driver")

    if req.status == "started" and req.otp:
        if req.otp != ride.otp:
            raise HTTPException(status_code=400, detail="Invalid OTP")

    ride.status = req.status
    if req.status == "completed":
        ride.final_price = ride.estimated_price

    db.commit()
    db.refresh(ride)
    return ride
