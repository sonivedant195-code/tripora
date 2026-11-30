import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Calendar,
  Users,
  MapPin,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Compass,
  Star,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import HotelCard from '../components/hotels/HotelCard';
import PlaceCard from '../components/places/PlaceCard';
import WeatherRecommendations from '../components/weather/WeatherRecommendations';
import { hotelService, placeService, weatherService } from '../services/api';
import { CardSkeleton } from '../components/common/SkeletonLoader';
import { useAuth } from '../context/AuthContext';

const POPULAR_DESTINATIONS = [
  {
    name: 'Indore',
    tagline: 'Cleanest city & street food capital',
    attractions: 18,
    hotels: 24,
    image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Jaipur',
    tagline: 'Pink City of forts & royal palaces',
    attractions: 32,
    hotels: 45,
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Bhopal',
    tagline: 'City of picturesque lakes & mosques',
    attractions: 16,
    hotels: 20,
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Udaipur',
    tagline: 'Venice of the East & tranquil waters',
    attractions: 22,
    hotels: 38,
    image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Goa',
    tagline: 'Sun-drenched beaches & coastal forts',
    attractions: 40,
    hotels: 65,
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Manali',
    tagline: 'Snow-capped peaks & Himalayan trails',
    attractions: 26,
    hotels: 30,
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Delhi',
    tagline: 'Centuries of heritage & culinary hubs',
    attractions: 48,
    hotels: 80,
    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Mumbai',
    tagline: 'Gateway of India & vibrant coastline',
    attractions: 35,
    hotels: 72,
    image: 'https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&w=600&q=80',
  },
];

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Search Bar State
  const [destination, setDestination] = useState('Indore');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);

  // Content Data State
  const [featuredHotels, setFeaturedHotels] = useState([]);
  const [trendingPlaces, setTrendingPlaces] = useState([]);
  const [hiddenGems, setHiddenGems] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [hotelsRes, trendingRes, gemsRes, weatherRes, recsRes] = await Promise.all([
          hotelService.getHotels({ city: 'Indore' }),
          placeService.getTrending('Indore'),
          placeService.getHiddenGems('Indore'),
          weatherService.getWeather('Indore'),
          placeService.getRecommendations({ city: 'Indore', interests: user?.interests?.join(',') }),
        ]);

        setFeaturedHotels(hotelsRes.data.data?.slice(0, 3) || []);
        setTrendingPlaces(trendingRes.data.data?.slice(0, 3) || []);
        setHiddenGems(gemsRes.data.data?.slice(0, 3) || []);
        setWeatherData(weatherRes.data.data);
        setRecommendations(recsRes.data.data?.slice(0, 3) || []);
      } catch (err) {
        console.error('[Home] Error loading content:', err.message);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, [user]);

  const handleSearchHotels = (e) => {
    e.preventDefault();
    navigate(`/hotels?destination=${encodeURIComponent(destination || 'Indore')}&guests=${guests}`);
  };

  const handleExplorePlaces = (e) => {
    e.preventDefault();
    navigate(`/explore?city=${encodeURIComponent(destination || 'Indore')}`);
  };

  return (
    <div className="space-y-16 pb-20 pt-20">
      {/* ==================================================
          HERO SECTION
         ================================================== */}
      <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-[2.5rem] overflow-hidden bg-slate-900 min-h-[580px] flex items-center justify-center py-20 px-6 sm:px-12 shadow-2xl">
          {/* Hero Destination Background Image */}
          <img
            src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=2000&q=85"
            alt="Travel background"
            className="absolute inset-0 w-full h-full object-cover opacity-45 scale-105"
          />
          {/* Subtle Radial Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent" />

          {/* Hero Content */}
          <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-300 text-xs font-bold tracking-wide backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>THE INTELLIGENT TRAVEL OS</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight sm:leading-none">
              Explore More. <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-teal-100 to-sky-300">
                Travel Smarter.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto font-normal leading-relaxed">
              Discover amazing destinations, book the perfect stay, and plan unforgettable experiences — all in one place.
            </p>

            {/* Destination Search Box */}
            <div className="pt-4 max-w-3xl mx-auto">
              <div className="bg-white/95 backdrop-blur-md p-3 sm:p-4 rounded-3xl shadow-soft-lg border border-white/40 text-left">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* Destination Input */}
                  <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                      Destination
                    </label>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
                      <input
                        type="text"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="e.g. Indore, Jaipur"
                        className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none placeholder-slate-400"
                      />
                    </div>
                  </div>

                  {/* Check-in */}
                  <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                      Check-in
                    </label>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                      <input
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="w-full text-xs font-semibold text-slate-900 bg-transparent focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Check-out */}
                  <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                      Check-out
                    </label>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                      <input
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full text-xs font-semibold text-slate-900 bg-transparent focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Guests */}
                  <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                      Guests
                    </label>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-teal-600 shrink-0" />
                      <select
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6].map((g) => (
                          <option key={g} value={g}>
                            {g} Guest{g > 1 ? 's' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Search Buttons */}
                <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2 justify-end">
                  <button
                    onClick={handleSearchHotels}
                    className="px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-soft-sm transition-all flex items-center justify-center gap-2"
                  >
                    <Search className="w-4 h-4" /> Search Hotels
                  </button>
                  <button
                    onClick={handleExplorePlaces}
                    className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all flex items-center justify-center gap-2"
                  >
                    <Compass className="w-4 h-4 text-teal-400" /> Explore Places
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
          WEATHER RECOMMENDATION BANNER
         ================================================== */}
      {weatherData?.suggestions && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <WeatherRecommendations suggestions={weatherData.suggestions} />
        </section>
      )}

      {/* ==================================================
          POPULAR DESTINATIONS
         ================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">Top Destinations</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Popular Destinations</h2>
          </div>
          <Link
            to="/explore"
            className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1 group"
          >
            All Cities <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {POPULAR_DESTINATIONS.map((dest) => (
            <div
              key={dest.name}
              className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-soft-sm hover:shadow-soft-md transition-all duration-300 group flex flex-col"
            >
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 text-white text-lg font-black">{dest.name}</span>
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/90 text-slate-800 backdrop-blur-md">
                  {dest.attractions} Attractions
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <p className="text-xs text-slate-500 line-clamp-1">{dest.tagline}</p>
                <button
                  onClick={() => navigate(`/explore?city=${dest.name}`)}
                  className="w-full py-2 rounded-xl text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 transition-colors flex items-center justify-center gap-1"
                >
                  Explore {dest.name} <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ==================================================
          FEATURED HOTELS
         ================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">Handpicked Stays</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Featured Hotels in Indore</h2>
          </div>
          <Link
            to="/hotels"
            className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1 group"
          >
            View All Hotels <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {loading
            ? [1, 2, 3].map((i) => <CardSkeleton key={i} />)
            : featuredHotels.map((hotel) => <HotelCard key={hotel._id} hotel={hotel} />)}
        </div>
      </section>

      {/* ==================================================
          TRENDING NEAR YOU
         ================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-orange-600 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> Community Favorites
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Trending Places</h2>
          </div>
          <Link
            to="/explore"
            className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1 group"
          >
            Explore Sights <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {loading
            ? [1, 2, 3].map((i) => <CardSkeleton key={i} />)
            : trendingPlaces.map((place) => <PlaceCard key={place._id} place={place} />)}
        </div>
      </section>

      {/* ==================================================
          RECOMMENDED FOR YOU (Personalized)
         ================================================== */}
      {recommendations.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Tailored For Your Interests
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Recommended For You</h2>
            </div>
            <Link
              to="/profile"
              className="text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Update Interests
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recommendations.map((place) => (
              <PlaceCard key={place._id} place={place} />
            ))}
          </div>
        </section>
      )}

      {/* ==================================================
          HIDDEN GEMS
         ================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-purple-700 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Off The Beaten Path
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Secret Hidden Gems</h2>
          </div>
          <Link
            to="/explore?category=Hidden+Gems"
            className="text-xs font-bold text-purple-700 hover:text-purple-800 flex items-center gap-1 group"
          >
            All Hidden Gems <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {loading
            ? [1, 2, 3].map((i) => <CardSkeleton key={i} />)
            : hiddenGems.map((place) => <PlaceCard key={place._id} place={place} />)}
        </div>
      </section>

      {/* ==================================================
          TRIP PLANNER CTA PROMO BANNER
         ================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 rounded-[2.5rem] p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl space-y-4">
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-teal-500/30 text-teal-200 border border-teal-400/40">
              SMART TRIP PLANNER
            </span>
            <h3 className="text-3xl sm:text-4xl font-black leading-tight">
              Design your personalized 3-day itinerary in 10 seconds.
            </h3>
            <p className="text-sm text-teal-100 leading-relaxed">
              Tell Tripora your destination, budget, duration, and interests. Our travel engine generates an hourly timeline, route distances, live weather, and dynamic budget allocation charts.
            </p>
            <div className="pt-2">
              <Link
                to="/planner"
                className="px-6 py-3.5 rounded-2xl bg-white text-teal-900 hover:bg-teal-50 font-bold text-sm shadow-soft-md transition-all inline-flex items-center gap-2"
              >
                Launch Trip Planner <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="w-full lg:w-96 bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-white/15 pb-2 font-bold">
              <span>Sample Day 1 Itinerary</span>
              <span className="text-teal-300">Indore</span>
            </div>
            <div className="flex items-center justify-between text-teal-100">
              <span>09:00 AM • Rajwada Palace</span>
              <span>3.4 km</span>
            </div>
            <div className="flex items-center justify-between text-teal-100">
              <span>02:00 PM • Lal Bagh Palace</span>
              <span>4.2 km</span>
            </div>
            <div className="flex items-center justify-between text-teal-100">
              <span>07:30 PM • Sarafa Night Market</span>
              <span>12 min</span>
            </div>
            <div className="pt-2 border-t border-white/15 text-[11px] text-teal-200">
              ✓ Automated route calculation & budget tracker included
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;