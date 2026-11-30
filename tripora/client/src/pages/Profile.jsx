import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  User,
  Mail,
  MapPin,
  Sparkles,
  Check,
  Luggage,
  BookmarkCheck,
  Heart,
  Save,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';

const ALL_INTERESTS = [
  'History',
  'Food',
  'Nature',
  'Shopping',
  'Adventure',
  'Photography',
  'Family',
  'Budget travel',
  'Culture',
  'Luxury',
];

const Profile = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, updateProfile } = useAuth();
  const { favoriteCount } = useFavorites();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [homeCity, setHomeCity] = useState(user?.homeCity || '');
  const [interests, setInterests] = useState(user?.interests || ['History', 'Food', 'Nature']);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  const toggleInterest = (item) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateProfile({
        name,
        bio,
        homeCity,
        interests,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error('[Profile] Save error:', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
      {/* Profile Header */}
      <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 shadow-soft-sm flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
        <img
          src={
            user?.profileImage ||
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'
          }
          alt={user?.name}
          className="w-24 h-24 rounded-full object-cover ring-4 ring-teal-500/20 shadow-soft-sm"
        />

        <div className="space-y-1 flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900">{user?.name}</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200/60 inline-block w-fit mx-auto sm:mx-0">
              Verified Explorer
            </span>
          </div>
          <p className="text-xs text-slate-500">{user?.email}</p>
          <p className="text-xs text-slate-600 mt-1 flex items-center justify-center sm:justify-start gap-1">
            <MapPin className="w-3.5 h-3.5 text-teal-600" /> {user?.homeCity || 'Indore, India'}
          </p>
        </div>

        {/* Quick Link Stats */}
        <div className="flex gap-3 text-center">
          <Link
            to="/favorites"
            className="p-3 rounded-2xl bg-slate-50 hover:bg-rose-50 transition-colors border border-slate-100"
          >
            <span className="text-lg font-black text-slate-900 block">{favoriteCount}</span>
            <span className="text-[11px] text-slate-500">Saved</span>
          </Link>
          <Link
            to="/bookings"
            className="p-3 rounded-2xl bg-slate-50 hover:bg-teal-50 transition-colors border border-slate-100"
          >
            <span className="text-lg font-black text-slate-900 block">Stays</span>
            <span className="text-[11px] text-slate-500">Bookings</span>
          </Link>
          <Link
            to="/trips"
            className="p-3 rounded-2xl bg-slate-50 hover:bg-sky-50 transition-colors border border-slate-100"
          >
            <span className="text-lg font-black text-slate-900 block">Plans</span>
            <span className="text-[11px] text-slate-500">Trips</span>
          </Link>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSave} className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 shadow-soft-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Personal Travel Preferences</h3>
            <p className="text-xs text-slate-500">
              Customize your interests to train Tripora's recommendation engine.
            </p>
          </div>

          {savedSuccess && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 text-teal-700 text-xs font-bold border border-teal-200">
              <CheckCircle2 className="w-4 h-4 text-teal-600" />
              <span>Saved!</span>
            </div>
          )}
        </div>

        {/* Input fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Display Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-2xl bg-slate-50 border border-slate-200 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Home City
            </label>
            <input
              type="text"
              value={homeCity}
              onChange={(e) => setHomeCity(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-2xl bg-slate-50 border border-slate-200 focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Travel Bio & Notes
          </label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-2xl bg-slate-50 border border-slate-200 focus:border-teal-600 focus:outline-none"
          />
        </div>

        {/* Interests Selection */}
        <div className="space-y-2 pt-2">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Your Travel Interests
          </label>
          <div className="flex flex-wrap gap-2.5">
            {ALL_INTERESTS.map((interest) => {
              const active = interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    active
                      ? 'bg-teal-600 text-white shadow-soft-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" />}
                  <span>{interest}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-xs shadow-soft-sm transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Updating...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;
