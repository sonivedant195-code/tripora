import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Wifi, Coffee, Car, Waves, Heart, Star, Sparkles, Navigation } from 'lucide-react';
import { useFavorites } from '../../context/FavoritesContext';

const HotelCard = ({ hotel, onBookNow = null }) => {
  const { isFavorited, toggleFavorite } = useFavorites();
  const navigate = useNavigate();
  const favorited = isFavorited(hotel._id);

  const handleFavoriteClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleFavorite('Hotel', hotel._id, hotel);
  };

  const getAmenityIcon = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('wifi')) return <Wifi className="w-3.5 h-3.5" />;
    if (lower.includes('breakfast')) return <Coffee className="w-3.5 h-3.5" />;
    if (lower.includes('pool')) return <Waves className="w-3.5 h-3.5" />;
    if (lower.includes('parking')) return <Car className="w-3.5 h-3.5" />;
    return <Sparkles className="w-3.5 h-3.5" />;
  };

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-slate-100/80 shadow-soft-sm hover:shadow-soft-md transition-all duration-300 group flex flex-col">
      {/* Image container */}
      <div className="relative h-60 overflow-hidden bg-slate-100">
        <img
          src={hotel.images[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'}
          alt={hotel.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-80" />

        {/* Favorite Heart Button */}
        <button
          onClick={handleFavoriteClick}
          className="absolute top-3 right-3 p-2.5 rounded-full bg-white/90 backdrop-blur-md text-slate-600 hover:text-rose-600 hover:bg-white shadow-soft-sm transition-all duration-200"
          title={favorited ? 'Remove from favorites' : 'Save to favorites'}
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              favorited ? 'fill-rose-500 text-rose-500 scale-110' : 'text-slate-600'
            }`}
          />
        </button>

        {/* Hotel Type Badge */}
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/70 backdrop-blur-md text-white border border-white/10">
          {hotel.hotelType || 'Luxury'}
        </span>

        {/* Distance from center */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-xs text-white/90 font-medium bg-black/40 backdrop-blur-xs px-2.5 py-1 rounded-lg">
          <Navigation className="w-3.5 h-3.5 text-teal-400" />
          <span>{hotel.distanceFromCenterKm || '1.2'} km from city center</span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          {/* Rating & City */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1 text-slate-500 font-medium">
              <MapPin className="w-3.5 h-3.5 text-teal-600" />
              {hotel.city}
            </span>
            <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/50">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-bold text-slate-800 text-xs">{hotel.rating?.toFixed(1) || '4.7'}</span>
              <span className="text-slate-400 text-[11px]">({hotel.reviewCount?.toLocaleString() || '1,245'})</span>
            </div>
          </div>

          {/* Hotel Name */}
          <Link to={`/hotels/${hotel._id}`}>
            <h3 className="text-base font-bold text-slate-900 mt-2 hover:text-teal-600 transition-colors line-clamp-1">
              {hotel.name}
            </h3>
          </Link>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {hotel.description}
          </p>

          {/* Amenities Pills */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {(hotel.amenities || ['WiFi', 'Breakfast', 'Parking', 'Pool']).slice(0, 4).map((amenity) => (
              <span
                key={amenity}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100/80 text-slate-700"
              >
                {getAmenityIcon(amenity)}
                {amenity}
              </span>
            ))}
          </div>
        </div>

        {/* Pricing and Action Buttons */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-slate-400 font-medium">Starts from</span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-extrabold text-slate-900">
                ₹{hotel.pricePerNight?.toLocaleString('en-IN') || '3,499'}
              </span>
              <span className="text-xs text-slate-500 font-normal">/ night</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/hotels/${hotel._id}`}
              className="px-3 py-2 text-xs font-semibold rounded-xl text-teal-700 bg-teal-50 hover:bg-teal-100 transition-colors"
            >
              Details
            </Link>
            <button
              onClick={() => (onBookNow ? onBookNow(hotel) : navigate(`/hotels/${hotel._id}`))}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl text-white bg-teal-600 hover:bg-teal-700 shadow-xs transition-all"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelCard;