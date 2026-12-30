const API_BASE = "http://localhost:8000/api";

export async function loginUser(phone, name, role = "customer", vehicleType = null, vehicleNumber = null) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, name, role, vehicle_type: vehicleType, vehicle_number: vehicleNumber })
  });
  if (!res.ok) throw new Error("Login failed");
  return res.json();
}

export async function searchLocations(query) {
  if (!query || query.length < 2) return [];
  const res = await fetch(`${API_BASE}/locations/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) return [];
  return res.json();
}

export async function getEstimate(pickupLat, pickupLng, dropLat, dropLng) {
  const res = await fetch(`${API_BASE}/rides/estimate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      pickup_lat: pickupLat,
      pickup_lng: pickupLng,
      drop_lat: dropLat,
      drop_lng: dropLng
    })
  });
  if (!res.ok) throw new Error("Failed to get estimate");
  return res.json();
}

export async function getRoadRoute(pickupLat, pickupLng, dropLat, dropLng) {
  const coordinates = `${pickupLng},${pickupLat};${dropLng},${dropLat}`;
  const url = `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=false`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Road routing service is unavailable");

  const data = await res.json();
  const route = data.routes && data.routes[0];
  if (data.code !== "Ok" || !route || !route.geometry?.coordinates?.length) {
    throw new Error("No road route was found between these locations");
  }

  return {
    coordinates: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    distanceMeters: route.distance,
    durationSeconds: route.duration
  };
}

export async function bookRide(bookingData) {
  const res = await fetch(`${API_BASE}/rides/book`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bookingData)
  });
  if (!res.ok) throw new Error("Failed to book ride");
  return res.json();
}

export async function getRideStatus(rideId) {
  const res = await fetch(`${API_BASE}/rides/${rideId}`);
  if (!res.ok) throw new Error("Failed to get ride status");
  return res.json();
}

export async function cancelRide(rideId) {
  const res = await fetch(`${API_BASE}/rides/${rideId}/cancel`, {
    method: "POST"
  });
  if (!res.ok) throw new Error("Failed to cancel ride");
  return res.json();
}

export async function getDriverRequests(driverId) {
  const res = await fetch(`${API_BASE}/drivers/${driverId}/requests`);
  if (!res.ok) throw new Error("Failed to fetch driver requests");
  return res.json();
}

export async function acceptRide(driverId, rideId) {
  const res = await fetch(`${API_BASE}/drivers/${driverId}/rides/${rideId}/accept`, {
    method: "POST"
  });
  if (!res.ok) throw new Error("Failed to accept ride");
  return res.json();
}

export async function updateRideStatusByDriver(driverId, rideId, status, otp = null) {
  const res = await fetch(`${API_BASE}/drivers/${driverId}/rides/${rideId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, otp })
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Failed to update ride status");
  }
  return res.json();
}

export async function updateDriverStatus(driverId, isOnline, lat, lng) {
  const res = await fetch(`${API_BASE}/drivers/${driverId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_online: isOnline, current_lat: lat, current_lng: lng })
  });
  if (!res.ok) throw new Error("Failed to update driver status");
  return res.json();
}
