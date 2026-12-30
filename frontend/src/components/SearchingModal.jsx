import React, { useEffect } from 'react';
import { Loader2, X } from 'lucide-react';

export default function SearchingModal({ vehicleType, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center relative border-t-8 border-rapido-yellow">
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 p-1.5 rounded-full"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative w-24 h-24 mx-auto my-6 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-rapido-yellow animate-ping opacity-75"></div>
          <div className="absolute inset-2 rounded-full border-4 border-black animate-spin"></div>
          <Loader2 className="w-10 h-10 text-black animate-spin" />
        </div>

        <h3 className="text-xl font-black mb-1 capitalize">Connecting to {vehicleType}...</h3>
        <p className="text-sm text-gray-500 mb-6">Finding the nearest Captain for your trip</p>

        <button
          onClick={onCancel}
          className="w-full bg-red-100 hover:bg-red-200 text-red-700 font-bold py-2.5 rounded-xl transition text-sm"
        >
          Cancel Request
        </button>
      </div>
    </div>
  );
}
