import React, { useState, useEffect } from 'react';
import { searchLocations, getEstimate, getRoadRoute } from '../api';
import { MapPin, Navigation, Search, ArrowRight } from 'lucide-react';

export default function BookingPanel({ onEstimateLoaded, onRouteStatusChange, onRouteReset, pickup, setPickup, drop, setDrop }) {
  const [pickupQuery, setPickupQuery] = useState(pickup ? pickup.address : 'Majestic Bus Station, Bengaluru');
  const [dropQuery, setDropQuery] = useState(drop ? drop.address : 'Koramangala 4th Block, Bengaluru');

  const [pickupResults, setPickupResults] = useState([]);
  const [dropResults, setDropResults] = useState([]);

  const [loading, setLoading] = useState(false);

  // Initial default selection on mount
  useEffect(() => {
    if (!pickup) {
      const defaultPickup = { address: "Majestic Bus Station, Bengaluru", lat: 12.9767, lng: 77.5713 };
      setPickup(defaultPickup);
    }
    if (!drop) {
      const defaultDrop = { address: "Koramangala 4th Block, Bengaluru", lat: 12.9352, lng: 77.6245 };
      setDrop(defaultDrop);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (pickupQuery && pickupQuery.length >= 2) {
        const res = await searchLocations(pickupQuery);
        setPickupResults(res);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [pickupQuery]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (dropQuery && dropQuery.length >= 2) {
        const res = await searchLocations(dropQuery);
        setDropResults(res);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [dropQuery]);

  const handleSelectPickup = (item) => {
    setPickup({ address: item.display_name, lat: item.lat, lng: item.lng });
    setPickupQuery(item.display_name);
    setPickupResults([]);
    onRouteReset();
  };

  const handleSelectDrop = (item) => {
    setDrop({ address: item.display_name, lat: item.lat, lng: item.lng });
    setDropQuery(item.display_name);
    setDropResults([]);
    onRouteReset();
  };

  const handleFindRides = async (e) => {
    e.preventDefault();
    if (!pickup || !drop) {
      alert('Please select both pickup and drop locations');
      return;
    }
    setLoading(true);
    onRouteStatusChange({ state: 'loading' });
    try {
      const estimateRequest = getEstimate(pickup.lat, pickup.lng, drop.lat, drop.lng);
      const routeRequest = getRoadRoute(pickup.lat, pickup.lng, drop.lat, drop.lng)
        .then((route) => ({ route }))
        .catch((error) => ({ error }));
      const [data, routeResult] = await Promise.all([estimateRequest, routeRequest]);

      if (routeResult.error) {
        onRouteStatusChange({ state: 'error', message: routeResult.error.message });
        onEstimateLoaded(data, null);
      } else {
        onRouteStatusChange({ state: 'ready' });
        onEstimateLoaded(data, routeResult.route);
      }
    } catch (err) {
      onRouteStatusChange({ state: 'idle' });
      alert('Failed to get ride estimates');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-5 border border-gray-100">
      <h2 className="text-xl font-black mb-4 flex items-center space-x-2">
        <Navigation className="w-5 h-5 text-yellow-500" />
        <span>Where are you going?</span>
      </h2>

      <form onSubmit={handleFindRides} className="space-y-4">
        {/* Pickup Input */}
        <div className="relative">
          <div className="flex items-center space-x-3 bg-gray-50 border rounded-xl px-3 py-2.5 focus-within:ring-2 focus-within:ring-rapido-yellow">
            <MapPin className="w-5 h-5 text-green-600 shrink-0" />
            <input
              type="text"
              className="w-full bg-transparent focus:outline-none text-sm font-medium"
              placeholder="Enter pickup location"
              value={pickupQuery}
              onChange={(e) => {
                setPickupQuery(e.target.value);
                setPickup(null);
                onRouteReset();
              }}
            />
          </div>
          {pickupResults.length > 0 && (
            <ul className="absolute left-0 right-0 bg-white border rounded-xl shadow-lg mt-1 z-30 max-h-48 overflow-y-auto">
              {pickupResults.map((item, idx) => (
                <li
                  key={idx}
                  onClick={() => handleSelectPickup(item)}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-xs border-b last:border-none flex items-center space-x-2"
                >
                  <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">{item.display_name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Drop Input */}
        <div className="relative">
          <div className="flex items-center space-x-3 bg-gray-50 border rounded-xl px-3 py-2.5 focus-within:ring-2 focus-within:ring-rapido-yellow">
            <MapPin className="w-5 h-5 text-red-600 shrink-0" />
            <input
              type="text"
              className="w-full bg-transparent focus:outline-none text-sm font-medium"
              placeholder="Enter destination"
              value={dropQuery}
              onChange={(e) => {
                setDropQuery(e.target.value);
                setDrop(null);
                onRouteReset();
              }}
            />
          </div>
          {dropResults.length > 0 && (
            <ul className="absolute left-0 right-0 bg-white border rounded-xl shadow-lg mt-1 z-30 max-h-48 overflow-y-auto">
              {dropResults.map((item, idx) => (
                <li
                  key={idx}
                  onClick={() => handleSelectDrop(item)}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-xs border-b last:border-none flex items-center space-x-2"
                >
                  <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">{item.display_name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-rapido-yellow hover:bg-yellow-400 text-black font-black py-3.5 rounded-xl shadow-md transition flex items-center justify-center space-x-2"
        >
          <span>{loading ? 'Calculating Fares...' : 'View Estimated Fares'}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
