import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Clock, Calendar, Heart, Star, Sparkles, Navigation, ArrowRight } from 'lucide-react';
import { useFavorites } from '../../context/FavoritesContext';

const PlaceCard = ({ place, originHotel = null }) => {
  const { isFavorited, toggleFavorite } = useFavorites();
  const navigate = useNavigate();
  const favorited = isFavorited(place._id);

  const handleFavoriteClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleFavorite('TouristPlace', place._id, place);
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Historical':
        return 'bg-amber-50 text-amber-800 border-amber-200/60';
      case 'Nature':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200/60';
      case 'Food':
        return 'bg-orange-50 text-orange-800 border-orange-200/60';
      case 'Shopping':
        return 'bg-sky-50 text-sky-800 border-sky-200/60';
      case 'Hidden Gems':
        return 'bg-purple-50 text-purple-800 border-purple-200/60';
      case 'Adventure':
        return 'bg-rose-50 text-rose-800 border-rose-200/60';
      default:
        return 'bg-slate-50 text-slate-800 border-slate-200/60';
    }
  };

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-soft-sm hover:shadow-soft-md transition-all duration-300 group flex flex-col">
      {/* Image container */}
      <div className="relative h-56 overflow-hidden bg-slate-100">
        <img
          src={place.images[0] || 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=800&q=80'}
          alt={place.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-85" />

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

        {/* Category Pill */}
        <span
          className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-md ${getCategoryColor(
            place.category
          )}`}
        >
          {place.category}
        </span>

        {/* Hidden Gem / Trending badge */}
        {place.isHiddenGem && (
          <span className="absolute bottom-3 left-3 flex items-center gap-1 text-[11px] font-bold bg-purple-600/90 text-white px-2.5 py-1 rounded-lg backdrop-blur-xs">
            <Sparkles className="w-3 h-3" /> Hidden Gem
          </span>
        )}
        {place.isTrending && !place.isHiddenGem && (
          <span className="absolute bottom-3 left-3 flex items-center gap-1 text-[11px] font-bold bg-orange-600/90 text-white px-2.5 py-1 rounded-lg backdrop-blur-xs">
            🔥 Trending
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          {/* Rating & City */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1 text-slate-500 font-medium">
              <MapPin className="w-3.5 h-3.5 text-teal-600" />
              {place.city}
            </span>
            <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/50">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-bold text-slate-800">{place.rating?.toFixed(1) || '4.6'}</span>
              <span className="text-slate-400 text-[11px]">({place.reviewCount?.toLocaleString() || '1,800'})</span>
            </div>
          </div>

          {/* Place Name */}
          <Link to={`/places/${place._id}`}>
            <h3 className="text-base font-bold text-slate-900 mt-2 hover:text-teal-600 transition-colors line-clamp-1">
              {place.name}
            </h3>
          </Link>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {place.shortDescription || place.description}
          </p>

          {/* Metadata badges */}
          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-600 font-medium">
            <div className="flex items-center gap-1.5 truncate">
              <Clock className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span className="truncate">{place.estimatedDuration || '2 - 3 hours'}</span>
            </div>
            <div className="flex items-center gap-1.5 truncate">
              <Calendar className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span className="truncate">{place.bestTimeToVisit?.split('(')[0] || 'Evening'}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <Link
            to={`/places/${place._id}`}
            className="flex-1 py-2 text-xs font-semibold rounded-xl text-center text-teal-700 bg-teal-50 hover:bg-teal-100 transition-colors"
          >
            View Details
          </Link>
          <Link
            to={`/places/${place._id}#routes`}
            className="flex-1 py-2 text-xs font-semibold rounded-xl text-center text-white bg-teal-600 hover:bg-teal-700 transition-colors flex items-center justify-center gap-1"
          >
            <Navigation className="w-3.5 h-3.5" />
            Directions
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PlaceCard;