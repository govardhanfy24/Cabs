import React, { useState } from 'react';
import { loginUser } from '../api';
import { Phone, User, Shield, Bike, Car, Truck } from 'lucide-react';

export default function LoginModal({ onLoginSuccess }) {
  const [phone, setPhone] = useState('9876543299');
  const [name, setName] = useState('Rahul Verma');
  const [role, setRole] = useState('customer');
  const [vehicleType, setVehicleType] = useState('bike');
  const [vehicleNumber, setVehicleNumber] = useState('KA-01-AB-1234');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phone || !name) return;
    setLoading(true);
    try {
      const user = await loginUser(phone, name, role, role === 'driver' ? vehicleType : null, role === 'driver' ? vehicleNumber : null);
      onLoginSuccess(user);
    } catch (err) {
      alert('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border-t-8 border-rapido-yellow">
        <div className="text-center mb-6">
          <div className="bg-rapido-yellow w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 shadow-md">
            <Bike className="w-8 h-8 text-black" />
          </div>
          <h2 className="text-2xl font-black text-gray-900">Welcome to Rapido</h2>
          <p className="text-sm text-gray-500">Fastest Bike, Auto & Cab Booking App</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                required
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-rapido-yellow focus:outline-none"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="tel"
                required
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-rapido-yellow focus:outline-none"
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">I want to login as</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`py-2 rounded-lg font-bold text-sm border transition ${
                  role === 'customer' ? 'bg-rapido-yellow text-black border-rapido-yellow shadow' : 'bg-gray-50 text-gray-700 border-gray-200'
                }`}
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => setRole('driver')}
                className={`py-2 rounded-lg font-bold text-sm border transition ${
                  role === 'driver' ? 'bg-rapido-yellow text-black border-rapido-yellow shadow' : 'bg-gray-50 text-gray-700 border-gray-200'
                }`}
              >
                Captain (Driver)
              </button>
            </div>
          </div>

          {role === 'driver' && (
            <div className="space-y-3 pt-2 border-t">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Vehicle Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'bike', label: 'Bike', icon: Bike },
                    { id: 'auto', label: 'Auto', icon: Truck },
                    { id: 'cab', label: 'Cab', icon: Car }
                  ].map(v => {
                    const Icon = v.icon;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setVehicleType(v.id)}
                        className={`flex flex-col items-center p-2 rounded-lg border text-xs font-bold ${
                          vehicleType === v.id ? 'bg-black text-rapido-yellow border-black' : 'bg-gray-50 text-gray-700 border-gray-200'
                        }`}
                      >
                        <Icon className="w-5 h-5 mb-1" />
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Vehicle Number</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-rapido-yellow focus:outline-none uppercase"
                  placeholder="e.g. KA-01-AB-1234"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-rapido-yellow hover:bg-yellow-400 text-black font-black py-3 rounded-xl shadow-lg transition mt-4"
          >
            {loading ? 'Logging in...' : 'Continue with Phone'}
          </button>
        </form>
      </div>
    </div>
  );
}
