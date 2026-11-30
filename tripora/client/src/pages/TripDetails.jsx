import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Luggage,
  Calendar,
  MapPin,
  IndianRupee,
  Users,
  ArrowLeft,
  Trash2,
  Clock,
  Sparkles,
} from 'lucide-react';
import ItineraryTimeline from '../components/planner/ItineraryTimeline';
import BudgetChart from '../components/planner/BudgetChart';
import { tripService } from '../services/api';

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        setLoading(true);
        const res = await tripService.getTripById(id);
        setTrip(res.data.data);
      } catch (err) {
        console.error('[TripDetails] Error loading trip:', err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchTrip();
    }
  }, [id]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this trip?')) {
      try {
        await tripService.deleteTrip(id);
        navigate('/trips');
      } catch (err) {
        console.error('[TripDetails] Delete error:', err.message);
      }
    }
  };

  if (loading) {
    return (
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-40 bg-slate-200 rounded-3xl" />
        <div className="h-96 bg-slate-200 rounded-3xl" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="pt-32 pb-20 text-center space-y-3">
        <h2 className="text-xl font-bold text-slate-800">Trip not found</h2>
        <Link to="/trips" className="text-teal-600 font-bold hover:underline">
          Return to My Trips
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Back Button */}
      <Link
        to="/trips"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-teal-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Trips
      </Link>

      {/* Hero Overview Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 shadow-soft-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200">
              {trip.durationDays} Days Itinerary
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {trip.destination}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> {trip.travelers} Traveler(s)
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {trip.title}
          </h1>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Calendar className="w-3.5 h-3.5" />
            <span>
              {new Date(trip.startDate).toLocaleDateString()} —{' '}
              {new Date(trip.endDate).toLocaleDateString()}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleDelete}
            className="p-3 rounded-2xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
            title="Delete Trip"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Layout: Itinerary Timeline & Budget Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-slate-900">Detailed Day-By-Day Schedule</h3>
          <ItineraryTimeline itinerary={trip.itinerary} />
        </div>

        <div className="space-y-6">
          <BudgetChart budgetBreakdown={trip.budgetBreakdown} />

          {/* Hotel Homebase */}
          {trip.selectedHotel && (
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-soft-sm space-y-2 text-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Accommodations
              </span>
              <h4 className="font-bold text-slate-900 text-sm">{trip.selectedHotel.name}</h4>
              <p className="text-slate-500">{trip.selectedHotel.city} • ₹{trip.selectedHotel.pricePerNight} / night</p>
              <div className="pt-2">
                <Link
                  to={`/hotels/${trip.selectedHotel._id}`}
                  className="block text-center py-2 rounded-xl bg-teal-50 text-teal-700 font-bold hover:bg-teal-100 transition-colors"
                >
                  View Hotel Details
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TripDetails;
