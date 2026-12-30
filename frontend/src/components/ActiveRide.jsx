import React from 'react';
import { Phone, Shield, Star, X, CheckCircle, Navigation } from 'lucide-react';

export default function ActiveRide({ ride, onCancelRide }) {
  if (!ride) return null;

  const driver = ride.driver || {
    user: { name: 'Captain Suresh', phone: '9876543210' },
    vehicle_number: 'KA-01-HH-1234',
    rating: 4.9
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'accepted': return { text: 'Driver on the way', color: 'bg-yellow-100 text-yellow-800' };
      case 'arrived': return { text: 'Driver has arrived', color: 'bg-blue-100 text-blue-800' };
      case 'started': return { text: 'Trip in progress', color: 'bg-green-100 text-green-800' };
      default: return { text: status, color: 'bg-gray-100 text-gray-800' };
    }
  };

  const badge = getStatusBadge(ride.status);

  return (
    <div className="bg-white rounded-2xl shadow-xl p-5 border border-gray-100">
      <div className="flex justify-between items-center mb-4">
        <div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${badge.color}`}>
            {badge.text}
          </span>
          <h2 className="text-lg font-black mt-1 capitalize">{ride.vehicle_type} Ride Booked</h2>
        </div>
        <div className="bg-rapido-yellow text-black font-black px-3 py-1.5 rounded-xl text-lg shadow-sm">
          OTP: {ride.otp}
        </div>
      </div>

      {/* Driver Details Card */}
      <div className="bg-gray-50 rounded-xl p-4 border mb-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-black text-rapido-yellow w-12 h-12 rounded-full flex items-center justify-center font-black text-lg">
            {driver.user ? driver.user.name[0] : 'D'}
          </div>
          <div>
            <h4 className="font-black text-base">{driver.user ? driver.user.name : 'Captain'}</h4>
            <p className="text-xs text-gray-500 font-medium">{driver.vehicle_number} • ★ {driver.rating}</p>
          </div>
        </div>
        <a
          href={`tel:${driver.user ? driver.user.phone : '9876543210'}`}
          className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-xl shadow transition flex items-center justify-center"
        >
          <Phone className="w-5 h-5" />
        </a>
      </div>

      {/* Trip Info */}
      <div className="space-y-2 text-xs text-gray-600 mb-4 bg-gray-50 p-3 rounded-xl border">
        <div className="flex items-start space-x-2">
          <div className="w-2.5 h-2.5 rounded-full bg-green-600 mt-1 shrink-0"></div>
          <div>
            <span className="font-bold text-gray-800">Pickup:</span> {ride.pickup_address}
          </div>
        </div>
        <div className="flex items-start space-x-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-600 mt-1 shrink-0"></div>
          <div>
            <span className="font-bold text-gray-800">Drop:</span> {ride.drop_address}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t">
        <div>
          <span className="text-xs text-gray-500 block">Estimated Fare</span>
          <span className="text-xl font-black">₹{Math.round(ride.estimated_price)}</span>
        </div>

        {ride.status === 'accepted' || ride.status === 'arrived' ? (
          <button
            onClick={() => onCancelRide(ride.id)}
            className="bg-red-100 hover:bg-red-200 text-red-700 font-bold px-4 py-2 rounded-xl text-xs transition"
          >
            Cancel Ride
          </button>
        ) : (
          <div className="text-xs text-green-600 font-bold flex items-center space-x-1">
            <CheckCircle className="w-4 h-4" />
            <span>Enjoy your trip!</span>
          </div>
        )}
      </div>
    </div>
  );
}
