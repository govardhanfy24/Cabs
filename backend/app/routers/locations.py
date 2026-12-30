from fastapi import APIRouter, HTTPException, Query
import httpx

router = APIRouter(prefix="/api/locations", tags=["Locations"])

@router.get("/search")
async def search_locations(q: str = Query(..., min_length=2)):
    """Search locations using OpenStreetMap Nominatim API with fallback"""
    url = f"https://nominatim.openstreetmap.org/search?format=json&q={q}&countrycodes=in&limit=5"
    headers = {"User-Agent": "CabBookingApp/1.0"}
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(url, headers=headers)
            if response.status_code == 200:
                data = response.json()
                results = []
                for item in data:
                    results.append({
                        "display_name": item.get("display_name"),
                        "lat": float(item.get("lat")),
                        "lng": float(item.get("lon"))
                    })
                return results
    except Exception:
        pass

    # Fallback mock locations for testing/offline use
    mock_places = [
        {"display_name": "Majestic Bus Station, Bengaluru, Karnataka", "lat": 12.9767, "lng": 77.5713},
        {"display_name": "MG Road Metro Station, Bengaluru, Karnataka", "lat": 12.9756, "lng": 77.6066},
        {"display_name": "Koramangala 4th Block, Bengaluru, Karnataka", "lat": 12.9352, "lng": 77.6245},
        {"display_name": "Indiranagar 100ft Road, Bengaluru, Karnataka", "lat": 12.9719, "lng": 77.6412},
        {"display_name": "Kempegowda International Airport, Bengaluru", "lat": 13.1986, "lng": 77.7066},
        {"display_name": "Electronic City Phase 1, Bengaluru", "lat": 12.8456, "lng": 77.6603},
        {"display_name": "Whitefield Main Road, Bengaluru", "lat": 12.9698, "lng": 77.7500},
    ]
    query_lower = q.lower()
    filtered = [p for p in mock_places if query_lower in p["display_name"].lower()]
    return filtered if filtered else mock_places[:3]
