import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  Sparkles,
  MapPin,
  Star,
  SlidersHorizontal,
  Compass,
} from 'lucide-react';
import PlaceCard from '../components/places/PlaceCard';
import { CardSkeleton } from '../components/common/SkeletonLoader';
import { placeService } from '../services/api';

const CATEGORIES = [
  'All',
  'Historical',
  'Nature',
  'Food',
  'Shopping',
  'Adventure',
  'Entertainment',
  'Hidden Gems',
];

const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialCity = searchParams.get('city') || 'Indore';

  const [places, setPlaces] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [city, setCity] = useState(initialCity);
  const [searchQuery, setSearchQuery] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('rating');
  const [loading, setLoading] = useState(true);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPlaces();
    }, 300);
    return () => clearTimeout(timer);
  }, [selectedCategory, city, searchQuery, minRating, sortBy]);

  const fetchPlaces = async () => {
    try {
      setLoading(true);
      const params = {
        city,
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        search: searchQuery.trim() || undefined,
        sortBy,
      };

      const res = await placeService.getPlaces(params);
      let results = res.data.data || [];

      if (minRating > 0) {
        results = results.filter((p) => p.rating >= minRating);
      }

      setPlaces(results);
    } catch (err) {
      console.error('[Explore] Error fetching places:', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-700">
          <Compass className="w-4 h-4 text-teal-600" />
          <span>Attractions & Sights</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Discover Amazing Places
        </h1>
        <p className="text-sm text-slate-500 max-w-2xl">
          Explore historical monuments, legendary street food spots, serene lake gardens, and secluded local gems in {city}.
        </p>
      </div>

      {/* Filter and Search Bar Controls */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-soft-sm space-y-4">
        {/* Top Search Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Keyword Search */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-50 border border-slate-200">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search attractions, palaces, markets..."
              className="w-full text-xs font-medium text-slate-800 bg-transparent focus:outline-none placeholder-slate-400"
            />
          </div>

          {/* City Selector */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-50 border border-slate-200">
            <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full text-xs font-semibold text-slate-800 bg-transparent focus:outline-none"
            >
              <option value="Indore">Indore, Madhya Pradesh</option>
              <option value="Jaipur">Jaipur, Rajasthan</option>
              <option value="Bhopal">Bhopal, Madhya Pradesh</option>
              <option value="Udaipur">Udaipur, Rajasthan</option>
              <option value="Goa">Goa, Coastal</option>
              <option value="Manali">Manali, Himachal</option>
              <option value="Delhi">Delhi, NCR</option>
              <option value="Mumbai">Mumbai, Maharashtra</option>
            </select>
          </div>

          {/* Sort By & Minimum Rating */}
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 px-3 py-2 text-xs font-semibold text-slate-800 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none"
            >
              <option value="rating">Highest Rated</option>
              <option value="popularity">Most Popular</option>
              <option value="name">Alphabetical</option>
            </select>

            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="px-3 py-2 text-xs font-semibold text-slate-800 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none"
            >
              <option value={0}>All Ratings</option>
              <option value={4.0}>4.0+ Stars</option>
              <option value={4.5}>4.5+ Stars</option>
              <option value={4.8}>4.8+ Stars</option>
            </select>
          </div>
        </div>

        {/* Category Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 border-t border-slate-100">
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
                  isSelected
                    ? 'bg-teal-600 text-white shadow-soft-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {category === 'Hidden Gems' && '💎 '}
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Places Results Grid */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <p className="text-xs font-semibold text-slate-500">
            Showing <span className="font-bold text-slate-900">{places.length}</span> places in {city}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : places.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 p-8 space-y-3">
            <Compass className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No attractions found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              We couldn't find any tourist places matching your current filters. Try resetting the category or searching for another city like Indore.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
                setMinRating(0);
              }}
              className="px-4 py-2 text-xs font-bold text-teal-600 bg-teal-50 rounded-xl"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {places.map((place) => (
              <PlaceCard key={place._id} place={place} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;