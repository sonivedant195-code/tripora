import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Mail, ShieldCheck, Heart, Sparkles, Send, CheckCircle2 } from 'lucide-react';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center text-white shadow-soft-sm">
                <Compass className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">Tripora</span>
            </Link>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Stay. Explore. Navigate. Experience. Tripora is an intelligent tourism platform delivering seamless hotel stays, interactive road navigation, real-time weather forecasting, and personalized itineraries.
            </p>
            <div className="flex items-center gap-3 text-xs text-teal-400 font-medium">
              <span className="flex items-center gap-1.5 bg-teal-950/60 px-2.5 py-1 rounded-full border border-teal-800/50">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Local Spots
              </span>
              <span className="flex items-center gap-1.5 bg-teal-950/60 px-2.5 py-1 rounded-full border border-teal-800/50">
                <Sparkles className="w-3.5 h-3.5" /> AI Route Analysis
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Explore Tripora</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/explore" className="hover:text-teal-400 transition-colors">Tourist Attractions</Link></li>
              <li><Link to="/hotels" className="hover:text-teal-400 transition-colors">Book Hotels</Link></li>
              <li><Link to="/map" className="hover:text-teal-400 transition-colors">Interactive City Map</Link></li>
              <li><Link to="/planner" className="hover:text-teal-400 transition-colors">Smart Trip Planner</Link></li>
              <li><Link to="/weather" className="hover:text-teal-400 transition-colors">Live Weather Center</Link></li>
            </ul>
          </div>

          {/* Top Destinations */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Popular Hubs</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/explore?city=Indore" className="hover:text-teal-400 transition-colors">Indore (Heritage & Food)</Link></li>
              <li><Link to="/explore?city=Bhopal" className="hover:text-teal-400 transition-colors">Bhopal (City of Lakes)</Link></li>
              <li><Link to="/explore?city=Jaipur" className="hover:text-teal-400 transition-colors">Jaipur (Pink City)</Link></li>
              <li><Link to="/explore?city=Udaipur" className="hover:text-teal-400 transition-colors">Udaipur (Lakes & Palaces)</Link></li>
              <li><Link to="/explore?city=Goa" className="hover:text-teal-400 transition-colors">Goa (Beaches & Forts)</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Travel Dispatch</h4>
            <p className="text-xs text-slate-400 mb-3">
              Get secret weekend trails, flash hotel discounts, and seasonal festival alerts.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-teal-900/60 border border-teal-700/60 text-teal-300 text-xs">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                <span>You are subscribed to Tripora Dispatch!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full pl-3 pr-10 py-2 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 text-teal-400 hover:text-white"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Tripora Inc. All rights reserved. Crafted for modern wanderers.</p>
          <div className="flex items-center space-x-6">
            <Link to="/explore" className="hover:text-slate-400 transition-colors">Privacy Policy</Link>
            <Link to="/explore" className="hover:text-slate-400 transition-colors">Terms of Service</Link>
            <Link to="/explore" className="hover:text-slate-400 transition-colors">Support & FAQs</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;