import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Calendar,
  IndianRupee,
  Star,
  Heart,
  Navigation,
  Utensils,
  Hotel as HotelIcon,
  Sparkles,
  Info,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { placeService, hotelService, weatherService, routeService } from '../services/api';
import RouteComparator from '../components/places/RouteComparator';
import InteractiveMap from '../components/map/InteractiveMap';
import WeatherCard from '../components/weather/WeatherCard';
import ReviewSection from '../components/reviews/ReviewSection';
import { useFavorites } from '../context/FavoritesContext';

const PlaceDetails = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const fromHotelId = searchParams.get('fromHotel');

  const { isFavorited, toggleFavorite } = useFavorites();

  const [place, setPlace] = useState(null);
  const [candidateHotels, setCandidateHotels] = useState([]);
  const [selectedHotelId, setSelectedHotelId] = useState(fromHotelId || '');
  const [routeComparison, setRouteComparison] = useState(null);
  const [activeRouteId, setActiveRouteId] = useState(null);
  const [activeRoutePolyline, setActiveRoutePolyline] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlaceData = async () => {
      try {
        setLoading(true);
        const res = await placeService.getPlaceById(id);
        const p = res.data.data;
        setPlace(p);

        // Fetch hotels in the same city for route origin selection
        const hotelsRes = await hotelService.getHotels({ city: p.city });
        const allHotels = hotelsRes.data.data || [];
        setCandidateHotels(allHotels);

        // Auto select hotel
        const originHotel =
          allHotels.find((h) => h._id === fromHotelId) || allHotels[0];
        if (originHotel) {
          setSelectedHotelId(originHotel._id);
        }

        // Fetch weather for this place's coordinates
        if (p.coordinates) {
          const wRes = await weatherService.getWeather(p.city, p.coordinates.lat, p.coordinates.lng);
          setWeatherData(wRes.data.data);
        }
      } catch (err) {
        console.error('[PlaceDetails] Error fetching details:', err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPlaceData();
    }
  }, [id, fromHotelId]);

  // Trigger Route Comparison whenever place and selectedHotelId change
  useEffect(() => {
    const calculateRoute = async () => {
      if (!place || !selectedHotelId || candidateHotels.length === 0) return;
      const hotel = candidateHotels.find((h) => h._id === selectedHotelId);
      if (!hotel) return;

      try {
        const payload = {
          origin: hotel.coordinates,
          destination: place.coordinates,
          originName: hotel.name,
          destinationName: place.name,
          hotelId: hotel._id,
          placeId: place._id,
        };

        const res = await routeService.compareRoutes(payload);
        const routeResult = res.data.data;
        setRouteComparison(routeResult);

        // Set active route to recommended route
        if (routeResult?.recommendedRoute) {
          setActiveRouteId(routeResult.recommendedRoute.id);
          setActiveRoutePolyline(routeResult.recommendedRoute.coordinates);
        }
      } catch (err) {
        console.error('[PlaceDetails] Error calculating routes:', err.message);
      }
    };

    calculateRoute();
  }, [place, selectedHotelId, candidateHotels]);

  const handleRouteSelect = (routeId) => {
    setActiveRouteId(routeId);
    const matched = routeComparison?.alternativeRoutes?.find((r) => r.id === routeId);
    if (matched) {
      setActiveRoutePolyline(matched.coordinates);
    }
  };

  if (loading) {
    return (
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-pulse">
        <div className="h-96 bg-slate-200 rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-8 bg-slate-200 rounded w-1/2" />
            <div className="h-4 bg-slate-200 rounded w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!place) {
    return (
      <div className="pt-32 pb-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Tourist place not found</h2>
        <Link to="/explore" className="text-teal-600 font-bold hover:underline">
          Back to Explore
        </Link>
      </div>
    );
  }

  const favorited = isFavorited(place._id);
  const selectedHotel = candidateHotels.find((h) => h._id === selectedHotelId);

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200">
              {place.category}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-teal-600" /> {place.city}, India
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-1">{place.name}</h1>
          <p className="text-xs text-slate-500 mt-1">{place.address}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => toggleFavorite('TouristPlace', place._id, place)}
            className={`p-3 rounded-2xl border transition-all ${
              favorited
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-5 h-5 ${favorited ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
          <a
            href="#routes"
            className="px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-soft-sm transition-all flex items-center gap-2"
          >
            <Navigation className="w-4 h-4" /> Get Directions
          </a>
        </div>
      </div>

      {/* Hero Image */}
      <div className="relative h-[420px] rounded-3xl overflow-hidden bg-slate-900 shadow-soft-md">
        <img
          src={place.images[0] || 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1200&q=80'}
          alt={place.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
        <div className="absolute bottom-6 left-6 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-xl text-white text-xs font-bold">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>{place.rating?.toFixed(1)}</span>
            <span className="text-slate-300">({place.reviewCount?.toLocaleString()} reviews)</span>
          </div>
          {place.isHiddenGem && (
            <span className="bg-purple-600/90 text-white text-xs font-bold px-3 py-1.5 rounded-xl backdrop-blur-md">
              💎 Hidden Gem
            </span>
          )}
        </div>
      </div>

      {/* Quick Info Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-teal-600" /> Opening Hours
          </span>
          <p className="text-xs font-bold text-slate-800">{place.openingHours}</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5 text-teal-600" /> Entry Fee
          </span>
          <p className="text-xs font-bold text-slate-800">{place.entryFee}</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-teal-600" /> Best Time
          </span>
          <p className="text-xs font-bold text-slate-800">{place.bestTimeToVisit}</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-teal-600" /> Duration
          </span>
          <p className="text-xs font-bold text-slate-800">{place.estimatedDuration}</p>
        </div>
      </div>

      {/* Description & Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-slate-900">About {place.name}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{place.description}</p>
          </div>

          {/* Highlights */}
          {place.highlights && place.highlights.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500">Key Highlights</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {place.highlights.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 p-3 rounded-xl bg-teal-50/60 border border-teal-100 text-xs font-semibold text-teal-900"
                  >
                    <Sparkles className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================================================
              ROUTE SECTION: "HOW TO GET HERE"
             ================================================== */}
          <div id="routes" className="space-y-6 pt-6 border-t border-slate-100 scroll-mt-28">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wider">
                <Navigation className="w-4 h-4 text-teal-600" />
                <span>Navigation & Route Comparison Engine</span>
              </div>
              <h3 className="text-2xl font-black text-slate-900">How to Get Here</h3>
              <p className="text-xs text-slate-500">
                Choose your starting hotel to compare live routes evaluated by physical distance, estimated duration, and traffic congestion.
              </p>
            </div>

            {/* Origin Hotel Selector */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <HotelIcon className="w-4 h-4 text-teal-600" />
                <span>Select Your Origin Hotel:</span>
              </div>
              <select
                value={selectedHotelId}
                onChange={(e) => setSelectedHotelId(e.target.value)}
                className="w-full sm:w-auto px-4 py-2 text-xs font-semibold rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-teal-600"
              >
                {candidateHotels.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.name} ({h.distanceFromCenterKm} km from center)
                  </option>
                ))}
              </select>
            </div>

            {/* Interactive Route Comparator Component */}
            <RouteComparator
              routeData={routeComparison}
              activeRouteId={activeRouteId}
              onSelectRoute={handleRouteSelect}
            />

            {/* Map with Route Polyline */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                <span>Visual Road Trajectory</span>
                <span className="text-teal-700">Displaying selected route on road network</span>
              </div>
              <InteractiveMap
                hotels={selectedHotel ? [selectedHotel] : []}
                places={[place]}
                activeRoutePolyline={activeRoutePolyline}
                center={[place.coordinates.lat, place.coordinates.lng]}
                zoom={13}
                height="400px"
                showFilters={false}
              />
            </div>
          </div>

          {/* Nearby Restaurants & Cafes */}
          {place.nearbyRestaurants && place.nearbyRestaurants.length > 0 && (
            <div className="space-y-4 pt-6 border-t border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">Nearby Dining & Street Bites</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {place.nearbyRestaurants.map((res, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-white border border-slate-100 shadow-soft-sm flex items-center justify-between"
                  >
                    <div>
                      <h5 className="text-xs font-bold text-slate-900">{res.name}</h5>
                      <p className="text-[11px] text-slate-500">{res.cuisine} • {res.distance} away</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-md">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span>{res.rating}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Verified Community Reviews */}
          <div className="space-y-4 pt-6 border-t border-slate-100">
            <h3 className="text-xl font-bold text-slate-900">Traveler Reviews</h3>
            <ReviewSection targetId={place._id} targetType="TouristPlace" />
          </div>
        </div>

        {/* Right Column: Destination Weather & Quick Nearby Hotels */}
        <div className="space-y-6">
          {/* Weather Widget */}
          {weatherData && (
            <WeatherCard weatherData={weatherData} showForecast={true} />
          )}

          {/* Hotels near this place */}
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-soft-sm space-y-4">
            <h4 className="text-sm font-bold text-slate-900">Recommended Hotels Nearby</h4>
            <div className="space-y-3">
              {(place.nearbyHotels || candidateHotels.slice(0, 3)).map((h) => (
                <div key={h._id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50">
                  <div>
                    <Link to={`/hotels/${h._id}`} className="font-bold text-slate-900 hover:text-teal-600">
                      {h.name}
                    </Link>
                    <p className="text-[11px] text-slate-400">₹{h.pricePerNight?.toLocaleString('en-IN')} / night</p>
                  </div>
                  <Link
                    to={`/hotels/${h._id}`}
                    className="px-3 py-1 text-[11px] font-semibold rounded-lg bg-teal-50 text-teal-700"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaceDetails;