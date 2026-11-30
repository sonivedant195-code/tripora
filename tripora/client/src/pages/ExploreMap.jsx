import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, Navigation, Compass, Layers, Sparkles } from 'lucide-react';
import InteractiveMap from '../components/map/InteractiveMap';
import { hotelService, placeService } from '../services/api';

const ExploreMap = () => {
  const [searchParams] = useSearchParams();
  const initialCity = searchParams.get('city') || 'Indore';

  const [city, setCity] = useState(initialCity);
  const [hotels, setHotels] = useState([]);
  const [places, setPlaces] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMapData = async () => {
      try {
        setLoading(true);
        const [hotelsRes, placesRes] = await Promise.all([
          hotelService.getHotels({ city }),
          placeService.getPlaces({ city }),
        ]);

        setHotels(hotelsRes.data.data || []);
        setPlaces(placesRes.data.data || []);
      } catch (err) {
        console.error('[ExploreMap] Error loading map items:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMapData();
  }, [city]);

  // Center based on first item or default to Indore
  const defaultCenter = [22.7196, 75.8577];
  const center =
    places.length > 0
      ? [places[0].coordinates.lat, places[0].coordinates.lng]
      : defaultCenter;

  return (
    <div className="pt-20 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-5">
      {/* Top Header & City Filter */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-700">
            <Compass className="w-4 h-4 text-teal-600" />
            <span>Geospatial Discovery</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Explore {city} On Map
          </h1>
          <p className="text-xs text-slate-500">
            Click any pin to inspect ratings, distances, photos, and live navigation routes.
          </p>
        </div>

        {/* City Switcher */}
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-2xl border border-slate-200 shadow-soft-sm">
          <MapPin className="w-4 h-4 text-teal-600" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
          >
            <option value="Indore">Indore, MP</option>
            <option value="Jaipur">Jaipur, RJ</option>
            <option value="Bhopal">Bhopal, MP</option>
            <option value="Udaipur">Udaipur, RJ</option>
            <option value="Goa">Goa, Coastal</option>
            <option value="Manali">Manali, HP</option>
            <option value="Delhi">Delhi, NCR</option>
            <option value="Mumbai">Mumbai, MH</option>
          </select>
        </div>
      </div>

      {/* Full-Screen Height Map Container */}
      <div className="relative">
        <InteractiveMap
          hotels={hotels}
          places={places}
          center={center}
          zoom={13}
          height="calc(100vh - 240px)"
          showFilters={true}
          onMarkerSelect={(item) => setSelectedItem(item)}
        />
      </div>
    </div>
  );
};

export default ExploreMap;
