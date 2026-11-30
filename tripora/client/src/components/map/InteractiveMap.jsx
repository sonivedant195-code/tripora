import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import {
  Hotel as HotelIcon,
  Landmark,
  Utensils,
  ShoppingBag,
  Sparkles,
  Navigation,
  Star,
  Layers,
} from 'lucide-react';

// Custom SVG map pins
const createCustomPin = (color, type) => {
  let iconSvg = '';
  if (type === 'hotel') {
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 22v-6.57"/><path d="M12 11h.01"/><path d="M12 7h.01"/><path d="M14 15.43V22"/><path d="M15 16a5 5 0 0 0-6 0"/><path d="M16 11h.01"/><path d="M16 7h.01"/><path d="M8 11h.01"/><path d="M8 7h.01"/><rect x="4" y="2" width="16" height="20" rx="2"/></svg>`;
  } else if (type === 'food') {
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2"/><path d="M15 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`;
  } else if (type === 'shopping') {
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`;
  } else {
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`;
  }

  const html = `
    <div style="
      background-color: ${color};
      width: 32px;
      height: 32px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      border: 2px solid white;
      cursor: pointer;
    ">
      <div style="transform: rotate(45deg); display: flex; align-items: center; justify-content: center;">
        ${iconSvg}
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'custom-map-pin',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const hotelPin = createCustomPin('#0d9488', 'hotel'); // Teal
const placePin = createCustomPin('#f97316', 'landmark'); // Orange
const foodPin = createCustomPin('#e11d48', 'food'); // Rose
const shoppingPin = createCustomPin('#0284c7', 'shopping'); // Sky Blue

// Component to dynamically re-center map
const ChangeView = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || 13);
    }
  }, [center, zoom, map]);
  return null;
};

const InteractiveMap = ({
  hotels = [],
  places = [],
  activeRoutePolyline = null,
  center = [22.7196, 75.8577], // Default Indore
  zoom = 13,
  height = '600px',
  showFilters = true,
  onMarkerSelect = null,
}) => {
  const [filter, setFilter] = useState('all'); // all, hotels, attractions, food, shopping

  const filteredHotels = filter === 'all' || filter === 'hotels' ? hotels : [];
  const filteredPlaces =
    filter === 'all'
      ? places
      : filter === 'attractions'
      ? places.filter((p) => p.category === 'Historical' || p.category === 'Nature' || p.category === 'Hidden Gems')
      : filter === 'food'
      ? places.filter((p) => p.category === 'Food')
      : filter === 'shopping'
      ? places.filter((p) => p.category === 'Shopping')
      : [];

  return (
    <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-soft-md" style={{ height }}>
      {/* Category Filter Chips Bar */}
      {showFilters && (
        <div className="absolute top-4 left-4 z-[500] flex flex-wrap gap-1.5 bg-white/95 backdrop-blur-md p-1.5 rounded-2xl shadow-soft-md border border-slate-100">
          {[
            { id: 'all', label: 'All Sights', icon: Layers },
            { id: 'hotels', label: 'Hotels', icon: HotelIcon },
            { id: 'attractions', label: 'Attractions', icon: Landmark },
            { id: 'food', label: 'Dining & Street Food', icon: Utensils },
            { id: 'shopping', label: 'Shopping', icon: ShoppingBag },
          ].map((cat) => {
            const Icon = cat.icon;
            const isActive = filter === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setFilter(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Leaflet Map Container */}
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <ChangeView center={center} zoom={zoom} />

        {/* OpenStreetMap Tile Layer */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Active Route Polyline */}
        {activeRoutePolyline && activeRoutePolyline.length > 0 && (
          <Polyline
            positions={activeRoutePolyline}
            pathOptions={{
              color: '#0d9488',
              weight: 5,
              opacity: 0.85,
              dashArray: '8, 8',
            }}
          />
        )}

        {/* Hotel Markers */}
        {filteredHotels.map((hotel) => (
          <Marker
            key={`hotel-${hotel._id}`}
            position={[hotel.coordinates.lat, hotel.coordinates.lng]}
            icon={hotelPin}
            eventHandlers={{
              click: () => onMarkerSelect && onMarkerSelect(hotel),
            }}
          >
            <Popup>
              <div className="w-64 p-3 bg-white">
                <img
                  src={hotel.images[0]}
                  alt={hotel.name}
                  className="w-full h-28 object-cover rounded-xl mb-2"
                />
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-teal-700">Hotel</span>
                  <div className="flex items-center gap-0.5 text-amber-500 font-bold">
                    <Star className="w-3 h-3 fill-amber-400" />
                    <span>{hotel.rating}</span>
                  </div>
                </div>
                <h4 className="font-bold text-slate-900 text-sm mt-0.5 line-clamp-1">{hotel.name}</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">₹{hotel.pricePerNight?.toLocaleString('en-IN')} / night</p>
                <div className="mt-2 pt-2 border-t border-slate-100 flex gap-1.5">
                  <Link
                    to={`/hotels/${hotel._id}`}
                    className="flex-1 py-1.5 text-center text-xs font-semibold rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Tourist Place Markers */}
        {filteredPlaces.map((place) => {
          let pin = placePin;
          if (place.category === 'Food') pin = foodPin;
          else if (place.category === 'Shopping') pin = shoppingPin;

          return (
            <Marker
              key={`place-${place._id}`}
              position={[place.coordinates.lat, place.coordinates.lng]}
              icon={pin}
              eventHandlers={{
                click: () => onMarkerSelect && onMarkerSelect(place),
              }}
            >
              <Popup>
                <div className="w-64 p-3 bg-white">
                  <img
                    src={place.images[0]}
                    alt={place.name}
                    className="w-full h-28 object-cover rounded-xl mb-2"
                  />
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-orange-600">{place.category}</span>
                    <div className="flex items-center gap-0.5 text-amber-500 font-bold">
                      <Star className="w-3 h-3 fill-amber-400" />
                      <span>{place.rating}</span>
                    </div>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-0.5 line-clamp-1">{place.name}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{place.shortDescription}</p>
                  <div className="mt-2 pt-2 border-t border-slate-100 flex gap-1.5">
                    <Link
                      to={`/places/${place._id}`}
                      className="flex-1 py-1.5 text-center text-xs font-semibold rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100"
                    >
                      View Details
                    </Link>
                    <Link
                      to={`/places/${place._id}#routes`}
                      className="flex-1 py-1.5 text-center text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 flex items-center justify-center gap-1"
                    >
                      <Navigation className="w-3 h-3" />
                      Directions
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default InteractiveMap;