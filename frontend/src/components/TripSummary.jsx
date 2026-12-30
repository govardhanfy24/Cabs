import React, { useState } from 'react';
import { Star, CheckCircle, RotateCcw } from 'lucide-react';

export default function TripSummary({ ride, onBookNewTrip }) {
  const [rating, setRating] = useState(5);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitRating = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 text-center max-w-md mx-auto">
      <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
        <CheckCircle className="w-10 h-10" />
      </div>

      <h2 className="text-2xl font-black mb-1">Trip Completed!</h2>
      <p className="text-sm text-gray-500 mb-6">Hope you had a great ride with Rapido</p>

      <div className="bg-gray-50 rounded-xl p-4 border text-left mb-6 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Vehicle Type</span>
          <span className="font-bold capitalize">{ride.vehicle_type}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Distance Travelled</span>
          <span className="font-bold">{ride.estimated_distance_km} km</span>
        </div>
        <div className="flex justify-between border-t pt-2 text-base">
          <span className="font-black text-gray-900">Total Amount Paid</span>
          <span className="font-black text-green-600">₹{Math.round(ride.final_price || ride.estimated_price)}</span>
        </div>
      </div>

      {!submitted ? (
        <form onSubmit={handleSubmitRating} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-2">Rate your Captain</label>
            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1 focus:outline-none"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-rapido-yellow hover:bg-yellow-400 text-black font-black py-3 rounded-xl shadow-md transition"
          >
            Submit Feedback & Finish
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <p className="text-sm font-bold text-green-600">Thank you for your feedback!</p>
          <button
            onClick={onBookNewTrip}
            className="w-full bg-black text-rapido-yellow hover:bg-gray-800 font-black py-3 rounded-xl shadow-md transition flex items-center justify-center space-x-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Book Another Ride</span>
          </button>
        </div>
      )}
    </div>
  );
}
