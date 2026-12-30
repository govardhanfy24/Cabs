# Rapido-Inspired Cab Booking Application

A full-stack, production-ready Cab, Auto, and Bike Booking application inspired by Rapido, built with **FastAPI**, **SQLite**, **ReactJS (Vite & TailwindCSS)**, **React-Leaflet**, and **Docker Compose**.

---

## 🌟 Features

1. **Multi-Modal Rides**: Choose between **Rapido Bike**, **Auto Rickshaw**, and **AC Cab (Sedan)**.
2. **Interactive Map**: OpenStreetMap integration via Leaflet displaying pickup pins, destination pins, and routing polylines.
3. **Smart Pricing & Geocoding**: Haversine distance calculation and dynamic fare estimation (Base fare + per KM rate + per minute rate) with OpenStreetMap Nominatim geocoding search.
4. **Driver Matching & Captain Dashboard**: Dedicated driver view to go online, accept nearby ride requests, enter 4-digit safety OTP verification, and manage trip progression (`arrived` -> `started` -> `completed`).
5. **Real-time Ride Status Tracking**: Live tracking of ride state, driver details, and safety OTP verification.

---

## 🛠️ Tech Stack

- **Backend**: Python 3.11, FastAPI, SQLAlchemy ORM, SQLite, Pydantic v2, Pytest, Uvicorn.
- **Frontend**: React 18, Vite, TailwindCSS, Lucide Icons, React-Leaflet, Leaflet.
- **Containerization**: Docker & Docker Compose.

---

## 📋 Comprehensive Project Plan

### 1. System Architecture
- **Frontend**: ReactJS (Vite + TailwindCSS + React-Leaflet for interactive OpenStreetMap rendering and routing visualization).
- **Backend**: FastAPI (Python async web framework, Pydantic v2 data validation, WebSocket support for live driver tracking).
- **Database**: SQLite (lightweight relational database managed via SQLAlchemy ORM).
- **External / Geocoding Services**: OpenStreetMap / Nominatim API for geocoding, reverse geocoding, and routing estimates (with built-in Haversine fallback).
- **Deployment**: Docker & Docker Compose (multi-container setup for FastAPI backend, React frontend, and volume-mounted SQLite DB).

### 2. Database Design (SQLite / SQLAlchemy)
- **`users`**: Stores customer and driver profiles (`id`, `name`, `phone`, `email`, `role`, `created_at`).
- **`drivers`**: Captain profile details (`id`, `user_id`, `vehicle_type`, `vehicle_number`, `current_lat`, `current_lng`, `is_online`, `rating`).
- **`pricing_rules`**: Fare parameters (`id`, `vehicle_type`, `base_fare`, `per_km_rate`, `per_minute_rate`, `surge_multiplier`).
- **`rides`**: Complete trip lifecycle state (`id`, `customer_id`, `driver_id`, pickup/drop coordinates & addresses, estimated distance/duration/price, `status`, `otp`).

### 3. REST API & WebSocket Specifications (FastAPI)
- **Authentication & Users**: `POST /api/auth/login`, `GET /api/users/{user_id}`
- **Location & Pricing**: `GET /api/locations/search`, `POST /api/rides/estimate`
- **Rides & Booking**: `POST /api/rides/book`, `GET /api/rides/{ride_id}`, `POST /api/rides/{ride_id}/cancel`
- **Driver Operations**: `PATCH /api/drivers/{driver_id}/status`, `GET /api/drivers/{driver_id}/requests`, `POST /api/drivers/{driver_id}/rides/{ride_id}/accept`, `PATCH /api/drivers/{driver_id}/rides/{ride_id}/status`
- **WebSocket**: `WS /ws/ride/{ride_id}` for live tracking.

### 4. Frontend UI/UX (Rapido-Inspired)
- **Login / Onboarding Modal**: Phone number login & role selection (Customer / Captain).
- **Main Booking Dashboard**: Interactive Map with address search auto-suggest and vehicle selection cards for Bike, Auto, and Cab.
- **Searching & Matching Modal**: Radar animation matching nearby drivers.
- **Active Ride Tracking**: Driver details, safety OTP display, call button, and status badges.
- **Trip Summary & Rating**: Post-trip breakdown and star rating feedback.

### 5. Business Logic & Core Algorithms
- **Distance & Fare Calculation**: Haversine distance formula combined with base fares and per-KM/per-minute rates.
- **Driver Matching Algorithm**: Filters online drivers matching the requested vehicle type within vicinity.
- **Ride State Machine**: `requested` -> `accepted` -> `arrived` -> `started` (via OTP verification) -> `completed` / `cancelled`.

### 6. Testing Strategy
- **Backend Testing (`pytest`)**: Unit and integration tests covering pricing calculations, auth, and ride booking flows.

---

## 🚀 Getting Started

### Prerequisites
- Docker & Docker Compose installed on your machine.
- Alternatively, Python 3.11+ and Node.js 18+ for local running.

### Running with Docker Compose (Recommended)
```bash
docker-compose up --build
```
- **Frontend UI**: `http://localhost:3000`
- **Backend API & Swagger Docs**: `http://localhost:8000/docs`

---

## 🧪 Running Tests

### Backend Tests
```bash
cd backend
pip install -r requirements.txt
pytest
```
