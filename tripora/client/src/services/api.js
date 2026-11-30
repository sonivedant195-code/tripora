import axios from 'axios';

// In production (Netlify), API calls go through Netlify Functions at /.netlify/functions/api
// In development, Vite proxies /api → http://localhost:5000/api
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? '/.netlify/functions/api' : '/api');

const API = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Interceptor to attach JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tripora_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for clean error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred.';
    return Promise.reject(new Error(message));
  }
);

// Auth Service
export const authService = {
  login: (credentials) => API.post('/auth/login', credentials),
  register: (userData) => API.post('/auth/register', userData),
  getMe: () => API.get('/auth/me'),
  updateProfile: (profileData) => API.put('/auth/profile', profileData),
};

// Hotel Service
export const hotelService = {
  getHotels: (params) => API.get('/hotels', { params }),
  getHotelById: (id) => API.get(`/hotels/${id}`),
  getNearbyAttractions: (id) => API.get(`/hotels/${id}/nearby`),
};

// Places Service
export const placeService = {
  getPlaces: (params) => API.get('/places', { params }),
  getPlaceById: (id) => API.get(`/places/${id}`),
  getTrending: (city) => API.get('/places/trending', { params: { city } }),
  getHiddenGems: (city) => API.get('/places/hidden-gems', { params: { city } }),
  getRecommendations: (params) => API.get('/places/recommendations', { params }),
  getNearby: (lat, lng, radius) => API.get('/places/nearby', { params: { lat, lng, radius } }),
};

// Weather Service
export const weatherService = {
  getWeather: (city, lat, lng) => API.get('/weather', { params: { city, lat, lng } }),
};

// Route Comparison Service
export const routeService = {
  compareRoutes: (routePayload) => API.post('/routes/compare', routePayload),
};

// Booking Service
export const bookingService = {
  createBooking: (bookingData) => API.post('/bookings', bookingData),
  getMyBookings: () => API.get('/bookings/my'),
  getBookingById: (id) => API.get(`/bookings/${id}`),
  cancelBooking: (id) => API.put(`/bookings/${id}/cancel`),
};

// Trip Planner Service
export const tripService = {
  generateTripPlan: (planParams) => API.post('/trips/generate', planParams),
  createTrip: (tripData) => API.post('/trips', tripData),
  getMyTrips: () => API.get('/trips'),
  getTripById: (id) => API.get(`/trips/${id}`),
  deleteTrip: (id) => API.delete(`/trips/${id}`),
};

// Review Service
export const reviewService = {
  getReviews: (targetId, sortBy) => API.get(`/reviews/${targetId}`, { params: { sortBy } }),
  addReview: (reviewData) => API.post('/reviews', reviewData),
  voteHelpful: (id) => API.post(`/reviews/${id}/vote`),
};

// Favorite Service
export const favoriteService = {
  toggleFavorite: (itemType, itemId) => API.post('/favorites/toggle', { itemType, itemId }),
  getFavorites: () => API.get('/favorites'),
  removeFavorite: (id) => API.delete(`/favorites/${id}`),
};

export default API;
