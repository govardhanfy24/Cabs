import React, { useEffect } from 'react';
import { MapContainer as LeafletMap, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet marker icons in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapUpdater({ center, pickup, drop, routeCoords }) {
  const map = useMap();
  useEffect(() => {
    if (routeCoords && routeCoords.length > 1) {
      map.fitBounds(routeCoords, { padding: [64, 64], maxZoom: 15 });
    } else if (pickup && drop) {
      map.fitBounds(
        [
          [pickup.lat, pickup.lng],
          [drop.lat, drop.lng],
        ],
        { padding: [64, 64], maxZoom: 14 }
      );
    } else if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, pickup, drop, routeCoords, map]);
  return null;
}

export default function MapComponent({ pickup, drop, driverLocation, routeCoords }) {
  const defaultCenter = [12.9716, 77.5946]; // Bengaluru
  const center = pickup ? [pickup.lat, pickup.lng] : defaultCenter;

  const polylinePositions = routeCoords || [];

  return (
    <div className="w-full h-full relative">
      <LeafletMap center={center} zoom={13} scrollWheelZoom={true} className="w-full h-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater center={center} pickup={pickup} drop={drop} routeCoords={routeCoords} />

        {pickup && (
          <Marker position={[pickup.lat, pickup.lng]}>
            <Popup>
              <strong>Pickup Location:</strong> <br /> {pickup.address || "Selected Pickup"}
            </Popup>
          </Marker>
        )}

        {drop && (
          <Marker position={[drop.lat, drop.lng]}>
            <Popup>
              <strong>Drop-off Location:</strong> <br /> {drop.address || "Selected Destination"}
            </Popup>
          </Marker>
        )}

        {driverLocation && (
          <Marker position={[driverLocation.lat, driverLocation.lng]}>
            <Popup>
              <strong>Driver Location</strong>
            </Popup>
          </Marker>
        )}

        {polylinePositions.length > 0 && (
          <>
            <Polyline positions={polylinePositions} color="#111827" weight={9} opacity={0.75} />
            <Polyline positions={polylinePositions} color="#FFD300" weight={5} />
          </>
        )}
      </LeafletMap>
    </div>
  );
}
