import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  MapPin,
  Calendar,
  IndianRupee,
  Users,
  Compass,
  BookmarkCheck,
  Check,
  AlertCircle,
  Clock,
  Layers,
  ArrowRight,
} from 'lucide-react';
import ItineraryTimeline from '../components/planner/ItineraryTimeline';
import BudgetChart from '../components/planner/BudgetChart';
import { tripService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const INTEREST_OPTIONS = [
  'History',
  'Food',
  'Nature',
  'Shopping',
  'Adventure',
  'Photography',
  'Family',
  'Budget travel',
];

const TripPlanner = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  // Form inputs
  const [destination, setDestination] = useState('Indore');
  const [durationDays, setDurationDays] = useState(3);
  const [budget, setBudget] = useState(10000);
  const [travelers, setTravelers] = useState(1);
  const [selectedInterests, setSelectedInterests] = useState(
    user?.interests || ['History', 'Food', 'Nature']
  );
  const [startDate, setStartDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  );

  // Generated Plan & State
  const [generatedTrip, setGeneratedTrip] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState(null);

  const toggleInterest = (interest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const handleGeneratePlan = async (e) => {
    e.preventDefault();
    if (selectedInterests.length === 0) {
      setError('Please select at least one travel interest.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSaveSuccess(false);

      const payload = {
        destination,
        durationDays: Number(durationDays),
        budget: Number(budget),
        travelers: Number(travelers),
        interests: selectedInterests,
        startDate,
      };

      const res = await tripService.generateTripPlan(payload);
      setGeneratedTrip(res.data.data);

      // Scroll to generated results
      setTimeout(() => {
        const resultsEl = document.getElementById('planner-results');
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 200);
    } catch (err) {
      setError(err.message || 'Failed to generate itinerary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTrip = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await tripService.createTrip(generatedTrip);
      setSaveSuccess(true);

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch (err) {
      setError(err.message || 'Failed to save trip to profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      {/* Page Title */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-extrabold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Intelligent Itinerary & Budget Generator</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Design Your Dream Trip In Seconds
        </h1>
        <p className="text-sm sm:text-base text-slate-500 max-w-2xl mx-auto leading-relaxed">
          Input your travel destination, duration, budget, and favorite interests. Tripora's engine plans hourly stops, driving distances, live weather, and interactive expense allocation.
        </p>
      </div>

      {/* Main Generator Form */}
      <div className="max-w-4xl mx-auto bg-white p-6 sm:p-10 rounded-[2.5rem] border border-slate-200 shadow-soft-md">
        <form onSubmit={handleGeneratePlan} className="space-y-8">
          {error && (
            <div className="flex items-center gap-2 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Primary Trip Parameters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Destination */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Destination
              </label>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Indore"
                  className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
                />
              </div>
            </div>

            {/* Duration */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Duration (Days)
              </label>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                <select
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                    <option key={d} value={d}>
                      {d} Day{d > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Target Budget */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Total Budget (₹)
              </label>
              <div className="flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-teal-600 shrink-0" />
                <input
                  type="number"
                  required
                  min={2000}
                  step={500}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
                />
              </div>
            </div>

            {/* Travelers */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Travelers
              </label>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-teal-600 shrink-0" />
                <select
                  value={travelers}
                  onChange={(e) => setTravelers(Number(e.target.value))}
                  className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6].map((t) => (
                    <option key={t} value={t}>
                      {t} Traveler{t > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Interests Pill Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Select Your Travel Interests & Passions
            </label>
            <div className="flex flex-wrap gap-2.5">
              {INTEREST_OPTIONS.map((interest) => {
                const active = selectedInterests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      active
                        ? 'bg-teal-600 text-white shadow-soft-sm scale-105'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                    <span>{interest}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex justify-center">
            <button
              type="submit"
              disabled={loading}
              className="px-10 py-4 rounded-2xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-extrabold text-sm shadow-soft-md transition-all flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Compass className="w-5 h-5 animate-spin" />
                  Generating Custom Itinerary & Budget...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate {durationDays}-Day Trip Plan
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* ==================================================
          GENERATED TRIP RESULTS
         ================================================== */}
      {generatedTrip && (
        <div id="planner-results" className="space-y-10 scroll-mt-28">
          {/* Action Bar Header */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-soft-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
                <span className="px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200">
                  {generatedTrip.durationDays} Days
                </span>
                <span>•</span>
                <span>{generatedTrip.travelers} Traveler(s)</span>
                <span>•</span>
                <span>₹{generatedTrip.budget?.toLocaleString('en-IN')} Budget</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 mt-1">{generatedTrip.title}</h2>
            </div>

            <div className="flex items-center gap-3">
              {saveSuccess ? (
                <div className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                  <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                  <span>Saved to My Trips!</span>
                </div>
              ) : (
                <button
                  onClick={handleSaveTrip}
                  disabled={saving}
                  className="px-6 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-soft-sm transition-all flex items-center gap-2"
                >
                  <BookmarkCheck className="w-4 h-4 text-teal-400" />
                  {saving ? 'Saving...' : 'Save This Trip'}
                </button>
              )}
            </div>
          </div>

          {/* Dual Column Layout: Timeline vs Budget Recharts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* 2 Cols: Structured Itinerary Timeline */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
                    Day-By-Day Schedule
                  </span>
                  <h3 className="text-xl font-bold text-slate-900">Curated Daily Timeline</h3>
                </div>
              </div>

              <ItineraryTimeline itinerary={generatedTrip.itinerary} />
            </div>

            {/* 1 Col: Visual Budget Chart */}
            <div className="space-y-6">
              <BudgetChart budgetBreakdown={generatedTrip.budgetBreakdown} />

              {/* Selected Stay info */}
              {generatedTrip.selectedHotel && (
                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-soft-sm space-y-2 text-xs">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Recommended Home Base
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {generatedTrip.selectedHotel.name}
                  </h4>
                  <p className="text-slate-500">
                    ₹{generatedTrip.selectedHotel.pricePerNight?.toLocaleString('en-IN')} / night
                  </p>
                  <div className="pt-2">
                    <button
                      onClick={() => navigate(`/hotels/${generatedTrip.selectedHotel._id}`)}
                      className="w-full py-2 text-center rounded-xl bg-teal-50 text-teal-700 font-bold hover:bg-teal-100 transition-colors"
                    >
                      Inspect Hotel & Rooms
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TripPlanner;
