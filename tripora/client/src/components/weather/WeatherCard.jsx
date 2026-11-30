import React from 'react';
import {
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudLightning,
  CloudDrizzle,
  Snowflake,
  Wind,
  Droplets,
  Eye,
  Umbrella,
  Sunrise,
  Sunset,
  MapPin,
} from 'lucide-react';

const getWeatherIcon = (iconName, className = 'w-6 h-6') => {
  switch (iconName) {
    case 'Sun':
      return <Sun className={`${className} text-amber-500`} />;
    case 'CloudSun':
      return <CloudSun className={`${className} text-amber-400`} />;
    case 'Cloud':
      return <Cloud className={`${className} text-slate-400`} />;
    case 'CloudRain':
      return <CloudRain className={`${className} text-sky-500`} />;
    case 'CloudLightning':
      return <CloudLightning className={`${className} text-purple-500`} />;
    case 'CloudDrizzle':
      return <CloudDrizzle className={`${className} text-sky-400`} />;
    case 'Snowflake':
      return <Snowflake className={`${className} text-cyan-400`} />;
    default:
      return <Sun className={`${className} text-amber-500`} />;
  }
};

const WeatherCard = ({ weatherData, showForecast = true, compact = false }) => {
  if (!weatherData) return null;

  const { location, current, forecast } = weatherData;

  if (compact) {
    return (
      <div className="bg-gradient-to-br from-teal-500 to-teal-700 text-white p-4 rounded-2xl shadow-soft-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/20 backdrop-blur-md rounded-xl">
            {getWeatherIcon(current.icon, 'w-7 h-7 text-white')}
          </div>
          <div>
            <div className="flex items-center gap-1 text-xs text-teal-100 font-medium">
              <MapPin className="w-3 h-3" /> {location}
            </div>
            <div className="text-xl font-extrabold">{current.temperature}°C</div>
            <div className="text-xs text-teal-100">{current.label}</div>
          </div>
        </div>
        <div className="text-right text-xs text-teal-100 space-y-0.5">
          <p>Rain: {current.rainProbability}%</p>
          <p>Humidity: {current.humidity}%</p>
          <p>Wind: {current.windSpeed} km/h</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-soft-md overflow-hidden">
      {/* Current Weather Banner */}
      <div className="bg-gradient-to-r from-teal-600 via-teal-700 to-sky-700 text-white p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-200 uppercase tracking-wider mb-1">
              <MapPin className="w-3.5 h-3.5" /> Destination Weather
            </div>
            <h3 className="text-2xl sm:text-3xl font-black">{location}</h3>
            <p className="text-teal-100 text-sm mt-1">{current.label}</p>
          </div>

          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20">
            {getWeatherIcon(current.icon, 'w-12 h-12 text-amber-300')}
            <div>
              <div className="text-4xl font-black">{current.temperature}°C</div>
              <div className="text-xs text-teal-200">Feels like {current.feelsLike}°C</div>
            </div>
          </div>
        </div>

        {/* Vital Weather Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/15 text-xs">
          <div className="flex items-center gap-2.5 bg-white/10 p-2.5 rounded-xl">
            <Droplets className="w-4 h-4 text-sky-200" />
            <div>
              <p className="text-teal-200 text-[11px]">Humidity</p>
              <p className="font-bold">{current.humidity}%</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-white/10 p-2.5 rounded-xl">
            <Wind className="w-4 h-4 text-sky-200" />
            <div>
              <p className="text-teal-200 text-[11px]">Wind Speed</p>
              <p className="font-bold">{current.windSpeed} km/h</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-white/10 p-2.5 rounded-xl">
            <Umbrella className="w-4 h-4 text-sky-200" />
            <div>
              <p className="text-teal-200 text-[11px]">Rain Chance</p>
              <p className="font-bold">{current.rainProbability}%</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-white/10 p-2.5 rounded-xl">
            <Sunrise className="w-4 h-4 text-amber-200" />
            <div>
              <p className="text-teal-200 text-[11px]">Sun Times</p>
              <p className="font-bold">{current.sunrise} / {current.sunset}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Forecast */}
      {showForecast && forecast && forecast.length > 0 && (
        <div className="p-6 bg-slate-50/70">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
            7-Day Weather Forecast
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
            {forecast.map((day, idx) => (
              <div
                key={day.date || idx}
                className="bg-white p-3 rounded-2xl border border-slate-100 shadow-soft-sm flex flex-col items-center text-center space-y-1.5"
              >
                <span className="text-xs font-bold text-slate-800">{day.dayName}</span>
                <div className="my-1">{getWeatherIcon(day.icon, 'w-6 h-6')}</div>
                <div className="text-xs font-extrabold text-slate-900">{day.maxTemp}°C</div>
                <div className="text-[11px] text-slate-400 font-medium">{day.minTemp}°C</div>
                <div className="flex items-center gap-0.5 text-[10px] text-sky-600 font-semibold pt-1">
                  <Umbrella className="w-2.5 h-2.5" />
                  <span>{day.rainProbability}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WeatherCard;