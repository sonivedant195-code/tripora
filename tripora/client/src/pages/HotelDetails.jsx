import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Star,
  Heart,
  Navigation,
  Sparkles,
  Wifi,
  Coffee,
  Waves,
  Car,
  ShieldCheck,
  Clock,
  ArrowRight,
  CheckCircle,
  Building2,
  Calendar,
  Users,
} from 'lucide-react';
import { hotelService, weatherService } from '../services/api';
import WeatherCard from '../components/weather/WeatherCard';
import InteractiveMap from '../components/map/InteractiveMap';
import ReviewSection from '../components/reviews/ReviewSection';
import HotelBookingModal from '../components/hotels/HotelBookingModal';
import { useFavorites } from '../context/FavoritesContext';
import { CardSkeleton } from '../components/common/SkeletonLoader';

const HotelDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isFavorited, toggleFavorite } = useFavorites();

  const [hotel, setHotel] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  useEffect(() => {
    const fetchHotelData = async () => {
      try {
        setLoading(true);
        const res = await hotelService.getHotelById(id);
        const h = res.data.data;
        setHotel(h);

        // Fetch destination weather for this hotel coordinates
        if (h.coordinates) {
          const wRes = await weatherService.getWeather(h.city, h.coordinates.lat, h.coordinates.lng);
          setWeatherData(wRes.data.data);
        }
      } catch (err) {
        console.error('[HotelDetails] Error loading hotel:', err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchHotelData();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-pulse">
        <div className="h-96 bg-slate-200 rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-8 bg-slate-200 rounded w-1/2" />
            <div className="h-4 bg-slate-200 rounded w-full" />
            <div className="h-4 bg-slate-200 rounded w-3/4" />
          </div>
          <div className="h-80 bg-slate-200 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="pt-32 pb-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Hotel not found</h2>
        <Link to="/hotels" className="text-teal-600 font-bold hover:underline">
          Return to Hotel Search
        </Link>
      </div>
    );
  }

  const favorited = isFavorited(hotel._id);

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200">
              {hotel.hotelType || 'Luxury'} Hotel
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-teal-600" /> {hotel.city}, India
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-1">{hotel.name}</h1>
          <p className="text-xs text-slate-500 mt-1">{hotel.address} • {hotel.distanceFromCenterKm} km from center</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => toggleFavorite('Hotel', hotel._id, hotel)}
            className={`p-3 rounded-2xl border transition-all ${
              favorited
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-5 h-5 ${favorited ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
          <button
            onClick={() => setIsBookingOpen(true)}
            className="px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-soft-sm transition-all"
          >
            Reserve Now
          </button>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="space-y-3">
        <div className="relative h-[420px] rounded-3xl overflow-hidden bg-slate-900 shadow-soft-md">
          <img
            src={hotel.images[activeImageIdx] || hotel.images[0]}
            alt={hotel.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-xl text-white text-xs font-semibold">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>{hotel.rating?.toFixed(1)}</span>
            <span className="text-slate-300">({hotel.reviewCount} reviews)</span>
          </div>
        </div>

        {/* Thumbnail Row */}
        {hotel.images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {hotel.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIdx(idx)}
                className={`relative w-28 h-20 rounded-2xl overflow-hidden shrink-0 border-2 transition-all ${
                  activeImageIdx === idx ? 'border-teal-600 scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Content & Sidebar Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Description, Amenities, Rooms, Nearby, Reviews */}
        <div className="lg:col-span-2 space-y-10">
          {/* About Stay */}
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-slate-900">About this stay</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{hotel.description}</p>
          </div>

          {/* Amenities Grid */}
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-slate-900">Amenities & Perks</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(hotel.amenities || []).map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-semibold text-slate-800"
                >
                  <CheckCircle className="w-4 h-4 text-teal-600" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Available Rooms Section */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900">Available Room Options</h3>
            <div className="space-y-3">
              {(hotel.rooms || []).map((room) => (
                <div
                  key={room.roomType}
                  className="p-5 rounded-3xl border border-slate-200 bg-white hover:border-teal-600/60 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-slate-900">{room.roomType}</h4>
                    <p className="text-xs text-slate-500">{room.bedType} • Up to {room.capacity} Guests</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(room.amenities || []).map((a) => (
                        <span key={a} className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-600">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                    <div>
                      <span className="text-xl font-black text-slate-900">₹{room.price.toLocaleString('en-IN')}</span>
                      <span className="text-xs text-slate-500"> / night</span>
                    </div>
                    <button
                      onClick={() => setIsBookingOpen(true)}
                      className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs"
                    >
                      Select Room
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Places near this hotel */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">Proximity Discovery</span>
                <h3 className="text-xl font-bold text-slate-900">Top Places Near Your Stay</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(hotel.nearbyAttractions || []).map((attraction, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-3xl border border-slate-100 bg-white shadow-soft-sm flex items-center justify-between gap-3 hover:border-teal-200 transition-all"
                >
                  <div className="space-y-1">
                    <h5 className="text-sm font-bold text-slate-900">{attraction.name}</h5>
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      <span>{attraction.distanceKm} km</span>
                      <span>•</span>
                      <span>{attraction.travelTimeMin} min drive</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {attraction.placeRef && (
                      <Link
                        to={`/places/${attraction.placeRef._id || attraction.placeRef}?fromHotel=${hotel._id}`}
                        className="px-3 py-1.5 text-xs font-semibold rounded-xl text-center bg-teal-50 text-teal-700 hover:bg-teal-100"
                      >
                        View Details
                      </Link>
                    )}
                    <Link
                      to={`/places/${attraction.placeRef?._id || attraction.placeRef || ''}#routes`}
                      className="px-3 py-1.5 text-xs font-semibold rounded-xl text-center bg-teal-600 text-white hover:bg-teal-700 flex items-center justify-center gap-1"
                    >
                      <Navigation className="w-3 h-3" />
                      Get Directions
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Map */}
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-slate-900">Hotel Location & Surroundings</h3>
            <InteractiveMap
              hotels={[hotel]}
              center={[hotel.coordinates.lat, hotel.coordinates.lng]}
              zoom={14}
              height="350px"
              showFilters={false}
            />
          </div>

          {/* Verified Community Reviews */}
          <div className="space-y-4 pt-6 border-t border-slate-100">
            <h3 className="text-xl font-bold text-slate-900">Guest Ratings & Reviews</h3>
            <ReviewSection targetId={hotel._id} targetType="Hotel" />
          </div>
        </div>

        {/* Right Sticky Sidebar: Quick Reservation & Destination Weather */}
        <div className="space-y-6">
          {/* Reservation Card */}
          <div className="sticky top-28 bg-white p-6 rounded-3xl border border-slate-200 shadow-soft-md space-y-5">
            <div className="flex justify-between items-baseline">
              <div>
                <span className="text-xs text-slate-400">Nightly Rate</span>
                <div className="text-2xl font-black text-slate-900">
                  ₹{hotel.pricePerNight?.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200/60">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="text-xs font-bold text-slate-800">{hotel.rating?.toFixed(1)}</span>
              </div>
            </div>

            <button
              onClick={() => setIsBookingOpen(true)}
              className="w-full py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm shadow-soft-sm transition-all"
            >
              Reserve This Stay
            </button>

            <div className="text-xs text-slate-500 space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                <span>Simulated booking with instant confirmation</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-600" />
                <span>Free cancellation up to 24h before check-in</span>
              </div>
            </div>

            {/* Weather Snapshot Widget */}
            {weatherData && (
              <div className="pt-4 border-t border-slate-100">
                <WeatherCard weatherData={weatherData} showForecast={false} compact={true} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {isBookingOpen && (
        <HotelBookingModal
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
          hotel={hotel}
        />
      )}
    </div>
  );
};

export default HotelDetails;