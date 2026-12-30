import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import MapComponent from './components/MapComponent';
import LoginModal from './components/LoginModal';
import BookingPanel from './components/BookingPanel';
import VehicleSelector from './components/VehicleSelector';
import SearchingModal from './components/SearchingModal';
import ActiveRide from './components/ActiveRide';
import TripSummary from './components/TripSummary';
import DriverDashboard from './components/DriverDashboard';
import { bookRide, getRideStatus, cancelRide } from './api';
import { MapPin, Navigation } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [pickup, setPickup] = useState(null);
  const [drop, setDrop] = useState(null);
  const [roadRoute, setRoadRoute] = useState(null);
  const [routeStatus, setRouteStatus] = useState({ state: 'idle' });
  const [estimateData, setEstimateData] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [searching, setSearching] = useState(false);
  const [activeRide, setActiveRide] = useState(null);
  const [tripCompleted, setTripCompleted] = useState(false);
  const [driverLocation, setDriverLocation] = useState(null);

  //Test123
  // Poll ride status when active ride exists
  useEffect(() => {
    if (!activeRide) return;
    const interval = setInterval(async () => {
      try {
        const ride = await getRideStatus(activeRide.id);
        setActiveRide(ride);
        if (ride.status === 'completed') {
          setTripCompleted(true);
          setSearching(false);
        } else if (ride.status === 'cancelled') {
          setActiveRide(null);
          setSearching(false);
        }
      } catch (err) {
        console.error(err);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [activeRide]);

  const handleEstimateLoaded = (data, route) => {
    setRoadRoute(route);
    setEstimateData(data);
  };

  const handleRouteReset = () => {
    setRoadRoute(null);
    setRouteStatus({ state: 'idle' });
  };

  const handleSelectVehicle = async (vehicleType) => {
    setSelectedVehicle(vehicleType);
    setSearching(true);

    try {
      const bookingData = {
        customer_id: user.id,
        pickup_address: pickup.address,
        pickup_lat: pickup.lat,
        pickup_lng: pickup.lng,
        drop_address: drop.address,
        drop_lat: drop.lat,
        drop_lng: drop.lng,
        vehicle_type: vehicleType
      };

      const ride = await bookRide(bookingData);
      // Wait 3 seconds to show searching modal animation nicely, then transition to active ride
      setTimeout(() => {
        setActiveRide(ride);
        setSearching(false);
      }, 3000);
    } catch (err) {
      alert('Failed to book ride');
      setSearching(false);
    }
  };

  const handleCancelRide = async (rideId) => {
    try {
      await cancelRide(rideId);
      setActiveRide(null);
      setSelectedVehicle(null);
      setEstimateData(null);
    } catch (err) {
      alert('Failed to cancel ride');
    }
  };

  const handleBookNewTrip = () => {
    setActiveRide(null);
    setEstimateData(null);
    setSelectedVehicle(null);
    setTripCompleted(false);
    setSearching(false);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-100">
      {!user && <LoginModal onLoginSuccess={(u) => setUser(u)} />}

      <Navbar
        user={user}
        onLogout={() => setUser(null)}
        onSwitchRole={() => setUser({ ...user, role: user.role === 'customer' ? 'driver' : 'customer' })}
        currentRole={user ? user.role : 'customer'}
      />

      {user && user.role === 'driver' ? (
        <main className="flex-1 p-4 overflow-y-auto">
          <DriverDashboard user={user} />
        </main>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col md:flex-row relative">
          {/* Left Panel: Booking & Ride flow */}
          <div className="w-full md:w-[420px] max-h-[45vh] md:max-h-none md:h-full p-4 bg-white/90 backdrop-blur-md shadow-2xl z-20 overflow-y-auto flex flex-col justify-between shrink-0">
            <div className="space-y-4">
              {tripCompleted ? (
                <TripSummary ride={activeRide} onBookNewTrip={handleBookNewTrip} />
              ) : activeRide ? (
                <ActiveRide ride={activeRide} onCancelRide={handleCancelRide} />
              ) : estimateData ? (
                <VehicleSelector
                  estimateData={estimateData}
                  onSelectVehicle={handleSelectVehicle}
                  onBack={() => setEstimateData(null)}
                />
              ) : (
                <BookingPanel
                  onEstimateLoaded={handleEstimateLoaded}
                  onRouteStatusChange={setRouteStatus}
                  onRouteReset={handleRouteReset}
                  pickup={pickup}
                  setPickup={setPickup}
                  drop={drop}
                  setDrop={setDrop}
                />
              )}
            </div>

            <div className="text-center text-xs text-gray-400 py-3 mt-4 border-t">
              Rapido Clone • FastAPI & ReactJS
            </div>
          </div>

          {/* Right Panel: Interactive Map */}
          <section className="flex-1 min-h-[320px] md:min-h-0 relative flex flex-col bg-slate-100" aria-label="Selected trip map">
            <header className="shrink-0 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 px-4 py-3 bg-white border-b border-gray-200 shadow-sm z-10">
              <div className="flex items-center gap-2 min-w-fit">
                <div className="w-9 h-9 rounded-xl bg-rapido-yellow/20 flex items-center justify-center">
                  <Navigation className="w-5 h-5 text-gray-800" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-gray-900">Your route</h2>
                  <p className="text-xs text-gray-500">
                    {routeStatus.state === 'loading'
                      ? 'Finding the road route...'
                      : routeStatus.state === 'ready' && roadRoute
                        ? `Driving route · ${(roadRoute.distanceMeters / 1000).toFixed(1)} km · about ${Math.round(roadRoute.durationSeconds / 60)} min`
                        : routeStatus.state === 'error'
                          ? routeStatus.message
                          : pickup && drop
                            ? 'Click “View Estimated Fares” to draw the road route'
                            : 'Select both locations to preview'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 min-w-0">
                <div className="flex items-center gap-2 min-w-0 rounded-lg bg-gray-50 px-3 py-2">
                  <MapPin className="w-4 h-4 text-green-600 shrink-0" />
                  <span className="text-xs text-gray-700 truncate" title={pickup?.address || 'Choose a pickup location'}>
                    {pickup?.address || 'Choose a pickup location'}
                  </span>
                </div>
                <div className="flex items-center gap-2 min-w-0 rounded-lg bg-gray-50 px-3 py-2">
                  <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                  <span className="text-xs text-gray-700 truncate" title={drop?.address || 'Choose a destination'}>
                    {drop?.address || 'Choose a destination'}
                  </span>
                </div>
              </div>
            </header>
            <div className="flex-1 min-h-0 relative">
              <MapComponent
                pickup={pickup}
                drop={drop}
                driverLocation={driverLocation}
                routeCoords={roadRoute?.coordinates}
              />
            </div>
          </section>

          {searching && (
            <SearchingModal
              vehicleType={selectedVehicle}
              onCancel={() => {
                setSearching(false);
                setSelectedVehicle(null);
                if (activeRide) handleCancelRide(activeRide.id);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
