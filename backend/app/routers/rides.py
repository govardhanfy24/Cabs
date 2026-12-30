from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import database, schemas, crud, models

router = APIRouter(prefix="/api/rides", tags=["Rides"])

@router.post("/estimate", response_model=schemas.EstimateResponse)
def estimate_fare(req: schemas.EstimateRequest, db: Session = Depends(database.get_db)):
    return crud.get_estimates(db, req)

@router.post("/book", response_model=schemas.RideResponse)
def book_ride(req: schemas.RideBookRequest, db: Session = Depends(database.get_db)):
    ride = crud.create_ride(db, req)
    return ride

@router.get("/{ride_id}", response_model=schemas.RideResponse)
def get_ride(ride_id: int, db: Session = Depends(database.get_db)):
    ride = db.query(models.Ride).filter(models.Ride.id == ride_id).first()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found")
    return ride

@router.post("/{ride_id}/cancel", response_model=schemas.RideResponse)
def cancel_ride(ride_id: int, db: Session = Depends(database.get_db)):
    ride = db.query(models.Ride).filter(models.Ride.id == ride_id).first()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found")
    if ride.status in ["completed", "cancelled"]:
        raise HTTPException(status_code=400, detail=f"Cannot cancel ride in status {ride.status}")
    ride.status = "cancelled"
    db.commit()
    db.refresh(ride)
    return ride
