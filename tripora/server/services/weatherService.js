const axios = require('axios');

// In-memory cache for weather requests (10 minutes TTL)
const weatherCache = new Map();
const CACHE_TTL = 10 * 60 * 1000;

// Mapping of WMO weather codes to human-readable text and icons
const weatherCodeMap = {
  0: { label: 'Clear Sky', condition: 'Sunny', icon: 'Sun' },
  1: { label: 'Mainly Clear', condition: 'Sunny', icon: 'Sun' },
  2: { label: 'Partly Cloudy', condition: 'Partly Cloudy', icon: 'CloudSun' },
  3: { label: 'Overcast', condition: 'Cloudy', icon: 'Cloud' },
  45: { label: 'Foggy', condition: 'Fog', icon: 'CloudFog' },
  48: { label: 'Depositing Rime Fog', condition: 'Fog', icon: 'CloudFog' },
  51: { label: 'Light Drizzle', condition: 'Rain', icon: 'CloudDrizzle' },
  53: { label: 'Moderate Drizzle', condition: 'Rain', icon: 'CloudDrizzle' },
  55: { label: 'Dense Drizzle', condition: 'Rain', icon: 'CloudRain' },
  61: { label: 'Slight Rain', condition: 'Rain', icon: 'CloudRain' },
  63: { label: 'Moderate Rain', condition: 'Rain', icon: 'CloudRain' },
  65: { label: 'Heavy Rain', condition: 'Rain', icon: 'CloudRain' },
  71: { label: 'Slight Snow', condition: 'Snow', icon: 'Snowflake' },
  73: { label: 'Moderate Snow', condition: 'Snow', icon: 'Snowflake' },
  75: { label: 'Heavy Snow', condition: 'Snow', icon: 'Snowflake' },
  80: { label: 'Rain Showers', condition: 'Rain', icon: 'CloudRain' },
  81: { label: 'Moderate Showers', condition: 'Rain', icon: 'CloudRain' },
  82: { label: 'Violent Showers', condition: 'Rain', icon: 'CloudLightning' },
  95: { label: 'Thunderstorm', condition: 'Thunderstorm', icon: 'CloudLightning' },
};

// Known coordinates for fast lookup
const CITY_COORDINATES = {
  indore: { lat: 22.7196, lng: 75.8577, name: 'Indore', state: 'Madhya Pradesh', country: 'India' },
  bhopal: { lat: 23.2599, lng: 77.4126, name: 'Bhopal', state: 'Madhya Pradesh', country: 'India' },
  jaipur: { lat: 26.9124, lng: 75.7873, name: 'Jaipur', state: 'Rajasthan', country: 'India' },
  udaipur: { lat: 24.5854, lng: 73.7125, name: 'Udaipur', state: 'Rajasthan', country: 'India' },
  goa: { lat: 15.2993, lng: 74.1240, name: 'Goa', state: 'Goa', country: 'India' },
  delhi: { lat: 28.6139, lng: 77.2090, name: 'Delhi', state: 'Delhi', country: 'India' },
  mumbai: { lat: 19.0760, lng: 72.8777, name: 'Mumbai', state: 'Maharashtra', country: 'India' },
  manali: { lat: 32.2432, lng: 77.1892, name: 'Manali', state: 'Himachal Pradesh', country: 'India' },
};

const getCoordinatesForCity = async (cityName) => {
  const normalized = cityName.toLowerCase().trim();
  if (CITY_COORDINATES[normalized]) {
    return CITY_COORDINATES[normalized];
  }

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
    const res = await axios.get(geoUrl, { timeout: 4000 });
    if (res.data && res.data.results && res.data.results.length > 0) {
      const top = res.data.results[0];
      return {
        lat: top.latitude,
        lng: top.longitude,
        name: top.name,
        state: top.admin1 || '',
        country: top.country || '',
      };
    }
  } catch (err) {
    console.warn('[WeatherService] Geocoding lookup failed, falling back to Indore:', err.message);
  }
  return CITY_COORDINATES.indore;
};

const getWeatherData = async (lat, lng, cityName = 'Current Location') => {
  const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto`;
    const response = await axios.get(url, { timeout: 5000 });
    const data = response.data;

    const currentCode = data.current?.weather_code || 0;
    const weatherInfo = weatherCodeMap[currentCode] || { label: 'Sunny', condition: 'Sunny', icon: 'Sun' };

    const dailyForecast = (data.daily?.time || []).map((dateStr, idx) => {
      const code = data.daily.weather_code[idx] || 0;
      const dayInfo = weatherCodeMap[code] || { label: 'Sunny', condition: 'Sunny', icon: 'Sun' };
      const d = new Date(dateStr);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      return {
        date: dateStr,
        dayName,
        maxTemp: Math.round(data.daily.temperature_2m_max[idx]),
        minTemp: Math.round(data.daily.temperature_2m_min[idx]),
        condition: dayInfo.condition,
        label: dayInfo.label,
        icon: dayInfo.icon,
        rainProbability: data.daily.precipitation_probability_max[idx] || 0,
      };
    });

    const result = {
      location: cityName,
      coordinates: { lat, lng },
      current: {
        temperature: Math.round(data.current?.temperature_2m ?? 28),
        feelsLike: Math.round(data.current?.apparent_temperature ?? 29),
        condition: weatherInfo.condition,
        label: weatherInfo.label,
        icon: weatherInfo.icon,
        humidity: data.current?.relative_humidity_2m ?? 45,
        windSpeed: Math.round(data.current?.wind_speed_10m ?? 12),
        visibility: '10 km',
        rainProbability: data.daily?.precipitation_probability_max?.[0] ?? 0,
        sunrise: data.daily?.sunrise?.[0] ? new Date(data.daily.sunrise[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '06:15 AM',
        sunset: data.daily?.sunset?.[0] ? new Date(data.daily.sunset[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '06:45 PM',
      },
      forecast: dailyForecast.slice(0, 7),
    };

    weatherCache.set(cacheKey, { timestamp: Date.now(), data: result });
    return result;
  } catch (error) {
    console.error('[WeatherService] Live weather fetch failed:', error.message);
    // Reliable, graceful fallback with realistic data for demo
    return getFallbackWeather(lat, lng, cityName);
  }
};

const getFallbackWeather = (lat, lng, cityName) => {
  return {
    location: cityName,
    coordinates: { lat, lng },
    current: {
      temperature: 28,
      feelsLike: 29,
      condition: 'Sunny',
      label: 'Pleasant & Sunny',
      icon: 'Sun',
      humidity: 48,
      windSpeed: 11,
      visibility: '10 km',
      rainProbability: 5,
      sunrise: '06:18 AM',
      sunset: '06:42 PM',
    },
    forecast: [
      { dayName: 'Today', maxTemp: 30, minTemp: 20, condition: 'Sunny', label: 'Clear Sky', icon: 'Sun', rainProbability: 5 },
      { dayName: 'Tomorrow', maxTemp: 31, minTemp: 21, condition: 'Sunny', label: 'Mainly Clear', icon: 'Sun', rainProbability: 10 },
      { dayName: 'Wed', maxTemp: 29, minTemp: 19, condition: 'Partly Cloudy', label: 'Mild Clouds', icon: 'CloudSun', rainProbability: 15 },
      { dayName: 'Thu', maxTemp: 27, minTemp: 18, condition: 'Cloudy', label: 'Overcast', icon: 'Cloud', rainProbability: 25 },
      { dayName: 'Fri', maxTemp: 28, minTemp: 19, condition: 'Sunny', label: 'Bright & Warm', icon: 'Sun', rainProbability: 10 },
      { dayName: 'Sat', maxTemp: 31, minTemp: 22, condition: 'Sunny', label: 'Clear Sky', icon: 'Sun', rainProbability: 5 },
      { dayName: 'Sun', maxTemp: 30, minTemp: 20, condition: 'Partly Cloudy', label: 'Comfortable', icon: 'CloudSun', rainProbability: 10 },
    ],
  };
};

const getWeatherSuggestions = (weather) => {
  const condition = weather.current.condition.toLowerCase();
  const rainProb = weather.current.rainProbability;
  const temp = weather.current.temperature;

  if (rainProb > 50 || condition.includes('rain') || condition.includes('thunderstorm')) {
    return {
      status: 'Rain Expected',
      tagline: 'Rain is expected today. Perfect time for indoor exploration!',
      recommendedCategories: ['Shopping', 'Food', 'Entertainment'],
      activityIdeas: [
        'Explore Indore Central Museum & heritage indoor galleries',
        'Spend the afternoon at Phoenix Citadel Mall or Treasure Island',
        'Enjoy regional delicacies and hot street food at sheltered cafes',
      ],
      suitablePlaces: 'Museums, Shopping Malls, Indoor Attractions, Cafes & Fine Dining',
    };
  }

  if (temp > 35) {
    return {
      status: 'Warm Afternoon',
      tagline: 'Warm sunny weather. Ideal for morning sightseeing & evening walks.',
      recommendedCategories: ['Historical', 'Food', 'Shopping'],
      activityIdeas: [
        'Visit monuments early morning before peak heat',
        'Take a sunset stroll at Pipliyapala Regional Park',
        'Experience night food delights at famous Sarafa Bazaar',
      ],
      suitablePlaces: 'Heritage palaces in early hours, lake parks at sunset, night food markets',
    };
  }

  return {
    status: 'Pleasant & Sunny',
    tagline: 'Great weather for outdoor sightseeing and landmark discovery!',
    recommendedCategories: ['Historical', 'Nature', 'Adventure', 'Food'],
    activityIdeas: [
      'Stroll through Rajwada Palace and Lal Bagh gardens',
      'Boating and musical fountain show at Regional Park',
      'Food hopping across Chappan Dukan and traditional sweet shops',
    ],
    suitablePlaces: 'Historical Palaces, Lake Parks, Outdoor Street Food, Cultural Walks',
  };
};

module.exports = {
  getWeatherData,
  getCoordinatesForCity,
  getWeatherSuggestions,
};