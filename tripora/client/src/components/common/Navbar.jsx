import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  MapPin,
  Hotel,
  Calendar,
  CloudSun,
  Heart,
  Luggage,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  BookmarkCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { favoriteCount } = useFavorites();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserDropdownOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Explore', path: '/explore' },
    { label: 'Hotels', path: '/hotels' },
    { label: 'Map', path: '/map' },
    { label: 'Trip Planner', path: '/planner', highlight: true },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/90 backdrop-blur-md shadow-soft-sm py-3.5 border-b border-slate-100'
          : 'bg-white/80 backdrop-blur-sm py-5 border-b border-slate-100/60'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-teal-400 flex items-center justify-center text-white shadow-soft-sm group-hover:scale-105 transition-transform duration-200">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold tracking-tight text-slate-900 group-hover:text-teal-600 transition-colors">
                  Tripora
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-teal-50 text-teal-700 rounded-md border border-teal-200/60">
                  TRAVEL
                </span>
              </div>
              <p className="hidden md:block text-[11px] text-slate-500 font-medium tracking-wide">
                Stay. Explore. Navigate. Experience.
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 flex items-center gap-1.5 ${
                    isActive
                      ? 'text-teal-700 bg-teal-50 font-semibold shadow-xs'
                      : link.highlight
                      ? 'text-teal-700 hover:text-teal-800 bg-teal-50/70 hover:bg-teal-100/70'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  {link.highlight && <Sparkles className="w-3.5 h-3.5 text-teal-600" />}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Quick Weather Link */}
            <Link
              to="/weather"
              className="p-2 text-slate-600 hover:text-teal-700 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1.5 text-sm font-medium"
              title="Destination Weather & Forecasts"
            >
              <CloudSun className="w-5 h-5 text-sky-500" />
              <span className="hidden xl:inline">Weather</span>
            </Link>

            {/* Saved Favorites with live badge */}
            <Link
              to="/favorites"
              className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50/60 rounded-lg transition-colors relative flex items-center gap-1.5 text-sm font-medium"
              title="Saved Favorites"
            >
              <Heart className="w-5 h-5 text-rose-500" />
              {favoriteCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[11px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                  {favoriteCount}
                </span>
              )}
              <span className="hidden xl:inline">Saved</span>
            </Link>

            {/* My Trips */}
            {isAuthenticated && (
              <Link
                to="/trips"
                className="p-2 text-slate-600 hover:text-teal-700 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1.5 text-sm font-medium"
              >
                <Luggage className="w-5 h-5 text-teal-600" />
                <span className="hidden xl:inline">My Trips</span>
              </Link>
            )}

            {/* User Profile / Auth Actions */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 transition-all shadow-xs"
                >
                  <img
                    src={user?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                    alt={user?.name}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-teal-500/20"
                  />
                  <span className="text-xs font-semibold text-slate-800 max-w-[100px] truncate">
                    {user?.name?.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {isUserDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-soft-lg border border-slate-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-800 truncate">{user?.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-colors"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      Travel Profile & Interests
                    </Link>
                    <Link
                      to="/bookings"
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-colors"
                    >
                      <BookmarkCheck className="w-4 h-4 text-slate-400" />
                      My Stays & Bookings
                    </Link>
                    <Link
                      to="/trips"
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-colors"
                    >
                      <Luggage className="w-4 h-4 text-slate-400" />
                      My Trip Plans
                    </Link>
                    <div className="border-t border-slate-100 my-1"></div>
                    <button
                      onClick={logout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-xs hover:shadow-soft-sm transition-all"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden space-x-2">
            <Link to="/favorites" className="p-2 text-slate-600 relative">
              <Heart className="w-5 h-5 text-rose-500" />
              {favoriteCount > 0 && (
                <span className="absolute 1 top-0 right-0 bg-rose-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {favoriteCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Toggle navigation"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 pt-3 pb-6 space-y-3">
          <div className="grid grid-cols-2 gap-2 pt-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-2.5 rounded-xl text-sm font-medium text-center ${
                  location.pathname === link.path
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-sm font-medium">
            <Link
              to="/weather"
              className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-sky-50 text-sky-700"
            >
              <CloudSun className="w-4 h-4" /> Weather
            </Link>
            <Link
              to="/favorites"
              className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-rose-50 text-rose-700"
            >
              <Heart className="w-4 h-4" /> Favorites ({favoriteCount})
            </Link>
          </div>

          {isAuthenticated ? (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex items-center gap-3 px-2 py-1">
                <img
                  src={user?.profileImage}
                  alt={user?.name}
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-teal-500"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900">{user?.name}</p>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/profile"
                  className="px-3 py-2 text-xs font-semibold text-center rounded-lg bg-slate-100 text-slate-800"
                >
                  Profile & Interests
                </Link>
                <Link
                  to="/bookings"
                  className="px-3 py-2 text-xs font-semibold text-center rounded-lg bg-slate-100 text-slate-800"
                >
                  My Stays
                </Link>
                <Link
                  to="/trips"
                  className="col-span-2 px-3 py-2 text-xs font-semibold text-center rounded-lg bg-teal-50 text-teal-700"
                >
                  My Trip Itineraries
                </Link>
              </div>
              <button
                onClick={logout}
                className="w-full py-2.5 text-xs font-bold text-rose-600 bg-rose-50 rounded-xl"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-slate-100 flex gap-2">
              <Link
                to="/login"
                className="flex-1 py-2.5 text-center text-sm font-semibold rounded-xl bg-slate-100 text-slate-800"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="flex-1 py-2.5 text-center text-sm font-semibold rounded-xl bg-teal-600 text-white"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;