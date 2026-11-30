import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Hotel as HotelIcon, Landmark, Compass, ArrowRight } from 'lucide-react';
import HotelCard from '../components/hotels/HotelCard';
import PlaceCard from '../components/places/PlaceCard';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';

const Favorites = () => {
  const { user, isAuthenticated } = useAuth();
  const { favoritesList, favoriteCount, loading } = useFavorites();
  const [activeTab, setActiveTab] = useState('all'); // all, hotels, places

  if (!isAuthenticated) {
    return (
      <div className="pt-32 pb-20 px-4 text-center max-w-md mx-auto space-y-4">
        <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <Heart className="w-8 h-8 fill-rose-500 text-rose-500" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Your Saved Places</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Sign in to access your saved hotels, tourist landmarks, and secret hidden gems across all your devices.
        </p>
        <div className="pt-2">
          <Link
            to="/login"
            className="px-6 py-2.5 rounded-xl bg-teal-600 text-white font-bold text-xs inline-block"
          >
            Log In to View Favorites
          </Link>
        </div>
      </div>
    );
  }

  const { hotels = [], places = [] } = favoritesList;

  const showHotels = activeTab === 'all' || activeTab === 'hotels';
  const showPlaces = activeTab === 'all' || activeTab === 'places';

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-600">
            <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
            <span>Saved Collection</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
            My Favorite Spots
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            You have saved {favoriteCount} hotel{favoriteCount === 1 ? '' : 's'} and attraction{favoriteCount === 1 ? '' : 's'}.
          </p>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: 'All Items', count: favoriteCount },
            { id: 'hotels', label: 'Hotels', count: hotels.length },
            { id: 'places', label: 'Attractions', count: places.length },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-rose-600 text-white shadow-soft-sm'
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
      </div>

      {favoriteCount === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 p-8 space-y-4">
          <Heart className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">Your favorites list is empty</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click the heart icon on any hotel card or tourist place to save it for your upcoming journey.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              to="/explore"
              className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold"
            >
              Explore Attractions
            </Link>
            <Link
              to="/hotels"
              className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold"
            >
              Browse Hotels
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Saved Hotels Section */}
          {showHotels && hotels.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <HotelIcon className="w-4 h-4 text-teal-600" />
                <h3 className="text-xl font-bold text-slate-900">Saved Hotels ({hotels.length})</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {hotels.map((hotel) => (
                  <HotelCard key={hotel._id} hotel={hotel} />
                ))}
              </div>
            </div>
          )}

          {/* Saved Places Section */}
          {showPlaces && places.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-orange-600" />
                <h3 className="text-xl font-bold text-slate-900">Saved Attractions ({places.length})</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {places.map((place) => (
                  <PlaceCard key={place._id} place={place} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Favorites;
