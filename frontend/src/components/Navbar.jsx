import React from 'react';
import { Bike, User, LogOut, ShieldCheck } from 'lucide-react';

export default function Navbar({ user, onLogout, onSwitchRole, currentRole }) {
  return (
    <nav className="bg-rapido-dark text-white shadow-md px-4 py-3 flex justify-between items-center z-50 relative">
      <div className="flex items-center space-x-2 cursor-pointer">
        <div className="bg-rapido-yellow text-black p-2 rounded-lg font-black flex items-center space-x-1">
          <Bike className="w-6 h-6" />
          <span className="text-xl tracking-tight">RAPIDO</span>
        </div>
        <span className="text-xs bg-gray-800 text-rapido-yellow px-2 py-0.5 rounded font-medium border border-rapido-yellow/30">
          Cab & Bike Booking
        </span>
      </div>

      <div className="flex items-center space-x-4">
        {user ? (
          <>
            <div className="hidden md:flex items-center space-x-2 text-sm bg-gray-800 px-3 py-1.5 rounded-full">
              <User className="w-4 h-4 text-rapido-yellow" />
              <span>{user.name} ({user.role})</span>
            </div>

            <button
              onClick={onSwitchRole}
              className="text-xs bg-rapido-yellow text-black font-bold px-3 py-1.5 rounded hover:bg-yellow-400 transition"
            >
              Switch to {currentRole === 'customer' ? 'Driver View' : 'Customer View'}
            </button>

            <button
              onClick={onLogout}
              className="flex items-center space-x-1 text-gray-300 hover:text-white text-sm bg-gray-800 hover:bg-red-600 px-3 py-1.5 rounded transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </>
        ) : (
          <div className="flex items-center space-x-1 text-xs text-rapido-yellow bg-gray-800 px-3 py-1.5 rounded">
            <ShieldCheck className="w-4 h-4" />
            <span>Secure Ride Booking</span>
          </div>
        )}
      </div>
    </nav>
  );
}
