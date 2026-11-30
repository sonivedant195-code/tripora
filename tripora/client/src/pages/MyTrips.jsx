import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Luggage,
  Calendar,
  IndianRupee,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight,
  Plus,
  Trash2,
} from 'lucide-react';
import { tripService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const MyTrips = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [trips, setTrips] = useState([]);
  const [categorized, setCategorized] = useState({ upcoming: [], past: [], saved: [] });
  const [activeTab, setActiveTab] = useState('upcoming'); // upcoming, past, saved
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
      return;
    }

    if (isAuthenticated) {
      fetchTrips();
    }
  }, [isAuthenticated, authLoading]);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const res = await tripService.getMyTrips();
      setTrips(res.data.data || []);
      setCategorized(res.data.categorized || { upcoming: [], past: [], saved: [] });
    } catch (err) {
      console.error('[MyTrips] Fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrip = async (e, tripId) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Are you sure you want to remove this trip plan?')) {
      try {
        await tripService.deleteTrip(tripId);
        fetchTrips();
      } catch (err) {
        console.error('[MyTrips] Delete error:', err.message);
      }
    }
  };

  const currentList = categorized[activeTab] || [];

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-700">
            <Luggage className="w-4 h-4 text-teal-600" />
            <span>Itinerary Dashboard</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
            My Travel Expeditions
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your upcoming itineraries, review past journeys, and browse saved trip blueprints.
          </p>
        </div>

        <Link
          to="/planner"
          className="px-5 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-soft-sm transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Plan New Trip
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'upcoming', label: 'Upcoming Trips', count: categorized.upcoming.length },
          { id: 'saved', label: 'Saved Blueprints', count: categorized.saved.length },
          { id: 'past', label: 'Past Journeys', count: categorized.past.length },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
                isActive
                  ? 'bg-teal-600 text-white shadow-soft-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Trips Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-slate-200 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : currentList.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 p-8 space-y-4">
          <Luggage className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No {activeTab} trips found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Ready to discover something extraordinary? Generate your first multi-day smart itinerary now.
          </p>
          <Link
            to="/planner"
            className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold inline-block"
          >
            Launch Trip Planner
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentList.map((trip) => {
            const placesCount = (trip.itinerary || []).reduce(
              (acc, curr) => acc + (curr.activities?.length || 0),
              0
            );

            return (
              <div
                key={trip._id}
                className="bg-white rounded-3xl border border-slate-100 shadow-soft-sm hover:shadow-soft-md transition-all p-6 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="flex items-center gap-1 font-bold text-teal-700">
                      <MapPin className="w-3.5 h-3.5" /> {trip.destination}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                      {trip.durationDays} Days
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-slate-900 line-clamp-1">{trip.title}</h4>

                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {new Date(trip.startDate).toLocaleDateString()} —{' '}
                      {new Date(trip.endDate).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Highlights Grid */}
                  <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs">
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-400">Total Budget</span>
                      <p className="font-extrabold text-slate-900">
                        ₹{trip.budget?.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-400">Planned Stops</span>
                      <p className="font-extrabold text-teal-700">{placesCount} attractions</p>
                    </div>
                  </div>

                  {/* Hotel preview */}
                  {trip.selectedHotel && (
                    <p className="text-[11px] text-slate-500 mt-2 truncate">
                      🏨 Stay: <span className="font-semibold text-slate-800">{trip.selectedHotel.name}</span>
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Link
                    to={`/trips/${trip._id}`}
                    className="flex-1 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-bold text-center transition-colors flex items-center justify-center gap-1"
                  >
                    View Trip <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={(e) => handleDeleteTrip(e, trip._id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete Trip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyTrips;
