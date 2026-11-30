import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Pages
import Home from './pages/Home';
import Explore from './pages/Explore';
import HotelSearch from './pages/HotelSearch';
import HotelDetails from './pages/HotelDetails';
import PlaceDetails from './pages/PlaceDetails';
import ExploreMap from './pages/ExploreMap';
import TripPlanner from './pages/TripPlanner';
import WeatherPage from './pages/WeatherPage';
import MyTrips from './pages/MyTrips';
import TripDetails from './pages/TripDetails';
import MyBookings from './pages/MyBookings';
import Favorites from './pages/Favorites';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';

function App() {
  return (
    <Router>
      <AuthProvider>
        <FavoritesProvider>
          <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-teal-500 selection:text-white">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/explore" element={<Explore />} />
                <Route path="/hotels" element={<HotelSearch />} />
                <Route path="/hotels/:id" element={<HotelDetails />} />
                <Route path="/places/:id" element={<PlaceDetails />} />
                <Route path="/map" element={<ExploreMap />} />
                <Route path="/planner" element={<TripPlanner />} />
                <Route path="/weather" element={<WeatherPage />} />
                <Route path="/trips" element={<MyTrips />} />
                <Route path="/trips/:id" element={<TripDetails />} />
                <Route path="/bookings" element={<MyBookings />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/profile" element={<Profile />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </FavoritesProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
