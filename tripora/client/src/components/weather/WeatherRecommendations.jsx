import React from 'react';
import { Sparkles, Sun, Umbrella, Compass, CheckCircle } from 'lucide-react';

const WeatherRecommendations = ({ suggestions }) => {
  if (!suggestions) return null;

  const isRain = suggestions.status?.toLowerCase().includes('rain');

  return (
    <div
      className={`p-6 rounded-3xl border transition-all ${
        isRain
          ? 'bg-gradient-to-r from-sky-50 to-indigo-50 border-sky-200'
          : 'bg-gradient-to-r from-amber-50/80 via-teal-50/50 to-emerald-50/80 border-teal-200'
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`p-3 rounded-2xl shrink-0 ${
            isRain ? 'bg-sky-500 text-white' : 'bg-teal-600 text-white'
          }`}
        >
          {isRain ? <Umbrella className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-800">
              Weather-Based Suggestions
            </span>
            <span className="text-xs font-bold text-teal-800">{suggestions.status}</span>
          </div>

          <h3 className="text-lg font-bold text-slate-900 leading-snug">
            {suggestions.tagline}
          </h3>

          <p className="text-xs text-slate-600">
            <span className="font-semibold text-slate-800">Ideal for today:</span> {suggestions.suitablePlaces}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2">
            {suggestions.activityIdeas?.map((idea, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 text-xs font-medium text-slate-700 bg-white/80 backdrop-blur-xs p-2.5 rounded-xl border border-slate-200/60"
              >
                <CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span className="line-clamp-1">{idea}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherRecommendations;