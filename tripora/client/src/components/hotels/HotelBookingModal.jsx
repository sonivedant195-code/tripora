import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Calendar, Users, BedDouble, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';
import Modal from '../common/Modal';
import { bookingService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const HotelBookingModal = ({ isOpen, onClose, hotel }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [selectedRoom, setSelectedRoom] = useState(
    hotel?.rooms?.[0]?.roomType || 'Deluxe King Room'
  );
  const [checkIn, setCheckIn] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [checkOut, setCheckOut] = useState(
    new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  );
  const [guests, setGuests] = useState(2);
  const [roomsCount, setRoomsCount] = useState(1);
  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(null);
  const [error, setError] = useState(null);

  if (!hotel) return null;

  // Calculate nights and price
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffTime = Math.max(86400000, end - start);
  const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  const matchedRoom = hotel.rooms?.find((r) => r.roomType === selectedRoom);
  const nightlyRate = matchedRoom ? matchedRoom.price : hotel.pricePerNight;
  const baseTotal = nightlyRate * nights * roomsCount;
  const tax = Math.round(baseTotal * 0.12);
  const grandTotal = baseTotal + tax;

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const payload = {
        hotelId: hotel._id,
        roomType: selectedRoom,
        checkIn,
        checkOut,
        guests: Number(guests),
        roomsCount: Number(roomsCount),
        guestDetails: {
          fullName,
          email,
          phone,
          specialRequests,
        },
      };

      const res = await bookingService.createBooking(payload);
      setBookingConfirmed(res.data.data);

      // Trigger celebratory confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (err) {
      setError(err.message || 'Failed to complete hotel booking reservation.');
    } finally {
      setLoading(false);
    }
  };

  const handleDone = () => {
    setBookingConfirmed(null);
    onClose();
    navigate('/bookings');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={bookingConfirmed ? 'Reservation Confirmed!' : `Reserve Stay at ${hotel.name}`}
      maxWidth="max-w-2xl"
    >
      {bookingConfirmed ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-16 h-16 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h4 className="text-xl font-bold text-slate-900">Your Booking is Confirmed!</h4>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            We have reserved your stay at <span className="font-semibold text-slate-900">{hotel.name}</span>. A confirmation has been stored to your account.
          </p>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-left max-w-md mx-auto space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Confirmation Code:</span>
              <span className="font-mono font-bold text-teal-700">{bookingConfirmed.confirmationCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Dates:</span>
              <span className="font-semibold text-slate-800">{new Date(checkIn).toLocaleDateString()} — {new Date(checkOut).toLocaleDateString()} ({nights} Nights)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Room:</span>
              <span className="font-semibold text-slate-800">{selectedRoom}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-sm">
              <span className="text-slate-900">Total Paid (Simulated):</span>
              <span className="text-teal-700">₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="pt-4 flex gap-3 justify-center">
            <button
              onClick={handleDone}
              className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm transition-all"
            >
              View in My Bookings
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleBookingSubmit} className="space-y-5">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Room Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Select Room Category
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(hotel.rooms || [
                { roomType: 'Deluxe King Room', price: hotel.pricePerNight, bedType: '1 King Bed' },
              ]).map((room) => (
                <div
                  key={room.roomType}
                  onClick={() => setSelectedRoom(room.roomType)}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                    selectedRoom === room.roomType
                      ? 'border-teal-600 bg-teal-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-slate-900">{room.roomType}</span>
                    <span className="text-xs font-extrabold text-teal-700">₹{room.price.toLocaleString('en-IN')}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                    <BedDouble className="w-3.5 h-3.5" /> {room.bedType || 'King Bed'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Dates & Guests */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Check-in</label>
              <input
                type="date"
                required
                value={checkIn}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Check-out</label>
              <input
                type="date"
                required
                value={checkOut}
                min={checkIn}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Guests</label>
              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-teal-600 focus:outline-none bg-white"
              >
                {[1, 2, 3, 4, 5, 6].map((g) => (
                  <option key={g} value={g}>{g} Guest{g > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rooms</label>
              <select
                value={roomsCount}
                onChange={(e) => setRoomsCount(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-teal-600 focus:outline-none bg-white"
              >
                {[1, 2, 3, 4].map((r) => (
                  <option key={r} value={r}>{r} Room{r > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Guest Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Guest Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Price Calculation Summary */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>₹{nightlyRate.toLocaleString('en-IN')} × {nights} nights × {roomsCount} room(s)</span>
              <span>₹{baseTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Taxes & Tourism Service Fee (12%)</span>
              <span>₹{tax.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-900 font-extrabold text-sm pt-2 border-t border-slate-200">
              <span>Total Payable</span>
              <span className="text-teal-700">₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              <span>Simulated Instant Booking</span>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-sm shadow-soft-sm transition-all"
            >
              {loading ? 'Confirming Stay...' : 'Reserve Now'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default HotelBookingModal;