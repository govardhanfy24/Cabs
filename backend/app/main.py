from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base, SessionLocal
from .models import *
from .routers import auth, locations, rides, drivers
from .websocket import router as ws_router
from .crud import seed_pricing_rules

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Rapido-Inspired Cab Booking API",
    description="Backend API for Cab, Auto, and Bike Booking with FastAPI & SQLite",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    db = SessionLocal()
    seed_pricing_rules(db)
    db.close()

app.include_router(auth.router)
app.include_router(locations.router)
app.include_router(rides.router)
app.include_router(drivers.router)
app.include_router(ws_router)

@app.get("/")
def read_root():
    return {"message": "Welcome to Cab Booking API (Rapido Clone)"}
