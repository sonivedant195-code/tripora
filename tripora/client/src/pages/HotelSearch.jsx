import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  Users,
  Filter,
  SlidersHorizontal,
  Hotel as HotelIcon,
  IndianRupee,
  Star,
  Check,
} from 'lucide-react';
import HotelCard from '../components/hotels/HotelCard';
import HotelBookingModal from '../components/hotels/HotelBookingModal';
import { CardSkeleton } from '../components/common/SkeletonLoader';
import { hotelService } from '../services/api';

const AMENITY_OPTIONS = [
  'Free WiFi',
  'Breakfast Included',
  'Swimming Pool',
  'Fitness Center',
  'Free Parking',
  'Restaurant',
  'Spa',
  'Air Conditioning',
];

const POPULAR_CITIES = ['Indore', 'Jaipur', 'Bhopal', 'Udaipur', 'Goa', 'Manali', 'Delhi', 'Mumbai'];

const HOTEL_TYPES = ['All', 'Luxury', 'Boutique', 'Heritage', 'Business', 'Resort', 'Budget'];

const HotelSearch = () => {
  const [searchParams] = useSearchParams();
  const initialDestination = searchParams.get('destination') || 'Indore';
  const initialGuests = Number(searchParams.get('guests')) || 2;

  const [hotels, setHotels] = useState([]);
  const [destination, setDestination] = useState(initialDestination);
  const [guests, setGuests] = useState(initialGuests);
  const [hotelType, setHotelType] = useState('All');
  const [maxPrice, setMaxPrice] = useState(10000);
  const [minRating, setMinRating] = useState(0);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [sortBy, setSortBy] = useState('rating');
  const [loading, setLoading] = useState(true);

  // Reservation Modal
  const [bookingHotel, setBookingHotel] = useState(null);

  useEffect(() => {
    fetchHotels();
  }, [destination, hotelType, maxPrice, minRating, selectedAmenities, sortBy]);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      const params = {
        destination: destination.trim() || undefined,
        hotelType: hotelType !== 'All' ? hotelType : undefined,
        maxPrice,
        rating: minRating > 0 ? minRating : undefined,
        amenities: selectedAmenities.length > 0 ? selectedAmenities.join(',') : undefined,
        sortBy,
      };

      const res = await hotelService.getHotels(params);
      setHotels(res.data.data || []);
    } catch (err) {
      console.error('[HotelSearch] Fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Page Title */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-700">
          <HotelIcon className="w-4 h-4 text-teal-600" />
          <span>Curated Accommodations</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Find Your Perfect Stay
        </h1>
        <p className="text-sm text-slate-500 max-w-2xl">
          Compare luxury resorts, heritage havelis, and boutique city hotels with real-time distance to top sights in {destination}.
        </p>
      </div>

      {/* Main Filter & Search Hub */}
      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-soft-sm space-y-5">
        {/* Top Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Destination */}
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
              City / Destination
            </label>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Enter city (e.g. Indore)"
                className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
              />
            </div>
          </div>

          {/* Hotel Type */}
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
              Stay Type
            </label>
            <select
              value={hotelType}
              onChange={(e) => setHotelType(e.target.value)}
              className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
            >
              {HOTEL_TYPES.map((t) => (
                <option key={t} value={t}>{t} Stays</option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
            >
              <option value="rating">Top Rated & Reviews</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="distance">Proximity to City Center</option>
            </select>
          </div>

          {/* Price Range Slider */}
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
              <span>Max Budget</span>
              <span className="text-teal-700">₹{maxPrice.toLocaleString('en-IN')}/night</span>
            </div>
            <input
              type="range"
              min={1500}
              max={15000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
            />
          </div>
        </div>

        {/* Amenities Selection Pills */}
        <div className="pt-2 border-t border-slate-100">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Filter Amenities
          </label>
          <div className="flex flex-wrap gap-2">
            {AMENITY_OPTIONS.map((amenity) => {
              const active = selectedAmenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  onClick={() => toggleAmenity(amenity)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    active
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" />}
                  {amenity}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Hotel Cards List */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <p className="text-xs font-semibold text-slate-500">
            Available <span className="font-bold text-slate-900">{hotels.length}</span> stays in {destination}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : hotels.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 p-8 space-y-3">
            <HotelIcon className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No hotels matched your filters</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your price ceiling, removing some required amenities, or searching for Indore.
            </p>
            <button
              onClick={() => {
                setHotelType('All');
                setMaxPrice(10000);
                setSelectedAmenities([]);
                setDestination('Indore');
              }}
              className="px-4 py-2 text-xs font-bold text-teal-600 bg-teal-50 rounded-xl"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map((hotel) => (
              <HotelCard
                key={hotel._id}
                hotel={hotel}
                onBookNow={(h) => setBookingHotel(h)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Reservation Modal Dialog */}
      {bookingHotel && (
        <HotelBookingModal
          isOpen={!!bookingHotel}
          onClose={() => setBookingHotel(null)}
          hotel={bookingHotel}
        />
      )}
    </div>
  );
};

export default HotelSearch;