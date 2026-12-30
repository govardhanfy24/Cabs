import React from 'react';
import { Bike, Car, Truck, Clock, ArrowRight } from 'lucide-react';

export default function VehicleSelector({ estimateData, onSelectVehicle, onBack }) {
  if (!estimateData) return null;

  const getVehicleIcon = (type) => {
    switch (type) {
      case 'bike': return Bike;
      case 'auto': return Truck;
      case 'cab': return Car;
      default: return Bike;
    }
  };

  const getVehicleSubtitle = (type) => {
    switch (type) {
      case 'bike': return 'Rapido Bike - Fastest & cheapest';
      case 'auto': return 'Auto Rickshaw - Doorstep pickup';
      case 'cab': return 'AC Cab (Sedan) - Comfortable ride';
      default: return 'Standard Ride';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-5 border border-gray-100">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-lg font-black">Choose a Ride</h2>
          <p className="text-xs text-gray-500">
            Distance: {estimateData.distance_km} km • Est. Time: {estimateData.duration_min} mins
          </p>
        </div>
        <button onClick={onBack} className="text-xs text-blue-600 font-bold hover:underline">
          Change Route
        </button>
      </div>

      <div className="space-y-3">
        {estimateData.estimates.map((est) => {
          const Icon = getVehicleIcon(est.vehicle_type);
          return (
            <div
              key={est.vehicle_type}
              onClick={() => onSelectVehicle(est.vehicle_type)}
              className="flex items-center justify-between p-3.5 rounded-xl border-2 border-gray-200 hover:border-rapido-yellow bg-gray-50 hover:bg-yellow-50/30 cursor-pointer transition shadow-sm"
            >
              <div className="flex items-center space-x-3">
                <div className="bg-rapido-yellow p-3 rounded-xl text-black">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black capitalize text-base">{est.vehicle_type}</h3>
                  <p className="text-xs text-gray-500">{getVehicleSubtitle(est.vehicle_type)}</p>
                  <div className="flex items-center space-x-1 text-xs text-gray-600 mt-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{Math.round(estimateData.duration_min)} mins away</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xl font-black text-gray-900">₹{Math.round(est.estimated_price)}</div>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-bold">
                  Best Price
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
