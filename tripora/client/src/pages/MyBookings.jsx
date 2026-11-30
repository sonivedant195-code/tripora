import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookmarkCheck,
  Calendar,
  Hotel as HotelIcon,
  IndianRupee,
  MapPin,
  Clock,
  ShieldCheck,
  AlertCircle,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import { bookingService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const MyBookings = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
      return;
    }

    if (isAuthenticated) {
      fetchBookings();
    }
  }, [isAuthenticated, authLoading]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await bookingService.getMyBookings();
      setBookings(res.data.data || []);
    } catch (err) {
      console.error('[MyBookings] Fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this hotel reservation?')) {
      try {
        await bookingService.cancelBooking(bookingId);
        fetchBookings();
      } catch (err) {
        console.error('[MyBookings] Cancel error:', err.message);
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Confirmed
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-700">
            <BookmarkCheck className="w-4 h-4 text-teal-600" />
            <span>Reservations & Stays</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
            My Hotel Bookings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track confirmed stays, voucher codes, guest details, and modification options.
          </p>
        </div>

        <Link
          to="/hotels"
          className="px-5 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-soft-sm transition-all"
        >
          Book Another Stay
        </Link>
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 bg-slate-200 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 p-8 space-y-4">
          <HotelIcon className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No active hotel reservations</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You don't have any booked stays right now. Explore top-rated hotels in Indore and beyond.
          </p>
          <Link
            to="/hotels"
            className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold inline-block"
          >
            Find Stays
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="bg-white rounded-3xl border border-slate-200 shadow-soft-sm p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
            >
              {/* Hotel & Stay Details */}
              <div className="flex items-start gap-4">
                <img
                  src={
                    booking.hotel?.images?.[0] ||
                    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80'
                  }
                  alt={booking.hotel?.name}
                  className="w-24 h-24 rounded-2xl object-cover shrink-0"
                />

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {getStatusBadge(booking.status)}
                    <span className="font-mono text-xs text-slate-500 font-bold">
                      Ref: {booking.confirmationCode}
                    </span>
                  </div>

                  <Link
                    to={`/hotels/${booking.hotel?._id}`}
                    className="text-base font-bold text-slate-900 hover:text-teal-600 transition-colors block"
                  >
                    {booking.hotel?.name || 'Grand Palace Hotel'}
                  </Link>

                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" />
                    {booking.hotel?.city || 'Indore'}, India
                  </p>

                  <p className="text-xs text-slate-700 font-semibold pt-1">
                    {booking.roomType} • {booking.guests} Guests • {booking.nights} Night(s)
                  </p>
                </div>
              </div>

              {/* Dates & Pricing */}
              <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-between w-full md:w-auto gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                <div className="text-left md:text-right space-y-0.5">
                  <span className="text-[11px] text-slate-400 font-medium">Dates of Stay</span>
                  <p className="text-xs font-bold text-slate-800">
                    {new Date(booking.checkIn).toLocaleDateString()} —{' '}
                    {new Date(booking.checkOut).toLocaleDateString()}
                  </p>
                </div>

                <div className="text-left md:text-right space-y-0.5">
                  <span className="text-[11px] text-slate-400 font-medium">Total Paid</span>
                  <p className="text-lg font-black text-slate-900">
                    ₹{booking.totalPrice?.toLocaleString('en-IN')}
                  </p>
                </div>

                {/* Cancel Action if confirmed */}
                {booking.status === 'confirmed' && (
                  <button
                    onClick={() => handleCancelBooking(booking._id)}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline pt-1"
                  >
                    Cancel Reservation
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
