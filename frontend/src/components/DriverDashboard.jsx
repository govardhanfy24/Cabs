import React, { useState, useEffect } from 'react';
import { getDriverRequests, acceptRide, updateRideStatusByDriver, updateDriverStatus } from '../api';
import { Bike, Power, MapPin, CheckCircle, Navigation, Phone, ArrowRight } from 'lucide-react';

export default function DriverDashboard({ user }) {
  const [isOnline, setIsOnline] = useState(true);
  const [requests, setRequests] = useState([]);
  const [activeRide, setActiveRide] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [loading, setLoading] = useState(false);

  const driverId = user.id; // In our mock setup, user id maps to driver or we fetch driver profile

  useEffect(() => {
    const fetchRequests = async () => {
      if (!isOnline) return;
      try {
        // For demo, driver id = user.id
        const res = await getDriverRequests(user.id);
        setRequests(res);

        // Check if there is an active accepted/arrived/started ride
        const currentActive = res.find(r => ['accepted', 'arrived', 'started'].includes(r.status));
        setActiveRide(currentActive || null);
      } catch (err) {
        console.error(err);
      }
    };

    fetchRequests();
    const interval = setInterval(fetchRequests, 4000);
    return () => clearInterval(interval);
  }, [isOnline, user.id]);

  const toggleOnline = async () => {
    const newState = !isOnline;
    setIsOnline(newState);
    try {
      await updateDriverStatus(user.id, newState, 12.9716, 77.5946);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAccept = async (rideId) => {
    try {
      const updated = await acceptRide(user.id, rideId);
      setActiveRide(updated);
    } catch (err) {
      alert(err.message || 'Failed to accept ride');
    }
  };

  const handleStatusUpdate = async (rideId, newStatus) => {
    try {
      const updated = await updateRideStatusByDriver(user.id, rideId, newStatus, newStatus === 'started' ? otpInput : null);
      setActiveRide(updated);
      if (newStatus === 'completed') {
        setActiveRide(null);
        setOtpInput('');
      }
    } catch (err) {
      alert(err.message || 'Failed to update ride status');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* Driver Status Card */}
      <div className="bg-white rounded-2xl shadow-xl p-6 border flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <div className="bg-rapido-yellow p-3.5 rounded-2xl text-black">
            <Bike className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-black">{user.name} (Captain)</h2>
            <p className="text-xs text-gray-500">Status: <span className={isOnline ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>{isOnline ? 'Online & Receiving Rides' : 'Offline'}</span></p>
          </div>
        </div>

        <button
          onClick={toggleOnline}
          className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-black shadow transition ${
            isOnline ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          <Power className="w-5 h-5" />
          <span>{isOnline ? 'Go Offline' : 'Go Online'}</span>
        </button>
      </div>

      {/* Active Trip Management */}
      {activeRide ? (
        <div className="bg-white rounded-2xl shadow-xl p-6 border-2 border-rapido-yellow">
          <div className="flex justify-between items-center mb-4">
            <div>
              <span className="text-xs bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full font-bold uppercase">
                Active Trip: {activeRide.status}
              </span>
              <h3 className="text-xl font-black mt-2 capitalize">{activeRide.vehicle_type} Ride</h3>
            </div>
            <div className="text-right">
              <span className="text-xs text-gray-500 block">Fare Amount</span>
              <span className="text-2xl font-black">₹{Math.round(activeRide.estimated_price)}</span>
            </div>
          </div>

          <div className="space-y-3 bg-gray-50 p-4 rounded-xl border mb-6 text-sm">
            <div className="flex items-start space-x-2">
              <MapPin className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <div>
                <strong>Pickup:</strong> {activeRide.pickup_address}
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <MapPin className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <strong>Drop:</strong> {activeRide.drop_address}
              </div>
            </div>
          </div>

          {activeRide.status === 'accepted' && (
            <button
              onClick={() => handleStatusUpdate(activeRide.id, 'arrived')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-3 rounded-xl shadow transition"
            >
              Reached Pickup Location
            </button>
          )}

          {activeRide.status === 'arrived' && (
            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl text-center">
                <p className="text-xs text-gray-600 mb-2 font-bold">Ask customer for 4-digit OTP to start trip:</p>
                <div className="text-2xl font-black tracking-widest text-black mb-3">Expected: {activeRide.otp}</div>
                <input
                  type="text"
                  maxLength="4"
                  placeholder="Enter 4-digit OTP"
                  className="w-48 mx-auto px-4 py-2 border rounded-xl text-center text-lg font-black tracking-widest focus:ring-2 focus:ring-rapido-yellow focus:outline-none block"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                />
              </div>
              <button
                onClick={() => handleStatusUpdate(activeRide.id, 'started')}
                disabled={otpInput.length !== 4}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-black py-3 rounded-xl shadow transition disabled:opacity-50"
              >
                Verify OTP & Start Trip
              </button>
            </div>
          )}

          {activeRide.status === 'started' && (
            <button
              onClick={() => handleStatusUpdate(activeRide.id, 'completed')}
              className="w-full bg-black text-rapido-yellow hover:bg-gray-800 font-black py-3 rounded-xl shadow transition"
            >
              Complete Trip & Collect Payment
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-xl p-6 border">
          <h3 className="text-lg font-black mb-4">Nearby Ride Requests ({requests.filter(r => r.status === 'requested').length})</h3>

          {requests.filter(r => r.status === 'requested').length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Navigation className="w-12 h-12 mx-auto mb-3 animate-pulse text-rapido-yellow" />
              <p className="font-bold text-gray-600">Waiting for ride requests nearby...</p>
              <p className="text-xs text-gray-400">Ensure you are online to receive bookings</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.filter(r => r.status === 'requested').map(ride => (
                <div key={ride.id} className="border-2 border-gray-200 rounded-2xl p-4 bg-gray-50 flex items-center justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="bg-rapido-yellow text-black font-black px-2.5 py-0.5 rounded text-xs uppercase">
                        {ride.vehicle_type}
                      </span>
                      <span className="text-sm font-black">₹{Math.round(ride.estimated_price)}</span>
                      <span className="text-xs text-gray-500">• {ride.estimated_distance_km} km</span>
                    </div>
                    <p className="text-xs text-gray-700"><strong>Pickup:</strong> {ride.pickup_address}</p>
                    <p className="text-xs text-gray-700"><strong>Drop:</strong> {ride.drop_address}</p>
                  </div>

                  <button
                    onClick={() => handleAccept(ride.id)}
                    className="bg-rapido-yellow hover:bg-yellow-400 text-black font-black px-6 py-3 rounded-xl shadow transition flex items-center space-x-1"
                  >
                    <span>Accept</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
