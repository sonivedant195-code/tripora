import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  CloudSun,
  MapPin,
  Compass,
  Sparkles,
  Droplets,
  Wind,
  Umbrella,
  Eye,
  Sunrise,
  Sunset,
} from 'lucide-react';
import WeatherCard from '../components/weather/WeatherCard';
import WeatherRecommendations from '../components/weather/WeatherRecommendations';
import { weatherService, placeService } from '../services/api';
import PlaceCard from '../components/places/PlaceCard';
import { WeatherSkeleton } from '../components/common/SkeletonLoader';

const POPULAR_WEATHER_CITIES = [
  'Indore',
  'Jaipur',
  'Bhopal',
  'Udaipur',
  'Goa',
  'Manali',
  'Delhi',
  'Mumbai',
];

const WeatherPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCity = searchParams.get('city') || 'Indore';

  const [city, setCity] = useState(initialCity);
  const [searchInput, setSearchInput] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [weatherPlaces, setWeatherPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchWeatherForCity(city);
  }, [city]);

  const fetchWeatherForCity = async (targetCity) => {
    try {
      setLoading(true);
      setError(null);

      const res = await weatherService.getWeather(targetCity);
      const data = res.data.data;
      setWeatherData(data);

      // Fetch recommended places for this city based on weather condition
      const placesRes = await placeService.getRecommendations({
        city: targetCity,
      });
      setWeatherPlaces(placesRes.data.data?.slice(0, 3) || []);
    } catch (err) {
      console.error('[WeatherPage] Fetch error:', err.message);
      setError("We couldn't load the weather right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setCity(searchInput.trim());
      setSearchParams({ city: searchInput.trim() });
    }
  };

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-600">
            <CloudSun className="w-4 h-4 text-sky-500" />
            <span>Meteorological Travel Intelligence</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
            Live Weather & Smart Activity Advisory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time conditions, 7-day outlook, and automated activity suggestions for {city}.
          </p>
        </div>

        {/* City Search Bar */}
        <form onSubmit={handleSearchSubmit} className="w-full md:w-80">
          <div className="flex items-center gap-2 p-2 rounded-2xl bg-white border border-slate-200 shadow-soft-sm focus-within:border-sky-500 transition-colors">
            <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search city (e.g. Indore)..."
              className="w-full text-xs font-semibold text-slate-900 bg-transparent focus:outline-none placeholder-slate-400"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-xs"
            >
              Check
            </button>
          </div>
        </form>
      </div>

      {/* Quick City Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2 shrink-0">
          Popular:
        </span>
        {POPULAR_WEATHER_CITIES.map((c) => (
          <button
            key={c}
            onClick={() => setCity(c)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              city.toLowerCase() === c.toLowerCase()
                ? 'bg-sky-600 text-white shadow-soft-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Weather Content */}
      {loading ? (
        <WeatherSkeleton />
      ) : error ? (
        <div className="p-8 text-center bg-white rounded-3xl border border-rose-100 text-rose-700 space-y-2">
          <p className="font-bold text-sm">{error}</p>
          <button
            onClick={() => fetchWeatherForCity('Indore')}
            className="px-4 py-2 text-xs font-bold bg-rose-50 text-rose-800 rounded-xl"
          >
            Reset to Indore Weather
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Main Weather Card */}
          <WeatherCard weatherData={weatherData} showForecast={true} />

          {/* Smart Weather-Based Activity Suggestions */}
          {weatherData?.suggestions && (
            <WeatherRecommendations suggestions={weatherData.suggestions} />
          )}

          {/* Sights Best Suited for Current Weather */}
          {weatherPlaces.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
                    Recommended For Current Weather
                  </span>
                  <h3 className="text-xl font-bold text-slate-900">
                    Handpicked Sights in {city}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {weatherPlaces.map((place) => (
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

export default WeatherPage;
