import React, { useState } from 'react';
import { Clock, MapPin, Navigation, CloudSun, IndianRupee, Sparkles, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const ItineraryTimeline = ({ itinerary = [] }) => {
  const [activeDay, setActiveDay] = useState(1);

  if (!itinerary || itinerary.length === 0) return null;

  const currentDayPlan = itinerary.find((d) => d.dayNumber === activeDay) || itinerary[0];

  return (
    <div className="space-y-6">
      {/* Day Selector Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        {itinerary.map((day) => {
          const isSelected = activeDay === day.dayNumber;
          return (
            <button
              key={day.dayNumber}
              onClick={() => setActiveDay(day.dayNumber)}
              className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                isSelected
                  ? 'bg-teal-600 text-white shadow-soft-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>DAY {day.dayNumber}</span>
              {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
            </button>
          );
        })}
      </div>

      {/* Current Day Theme Heading */}
      <div className="p-4 bg-teal-50/70 border border-teal-200/60 rounded-2xl flex items-center justify-between">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
            Day {currentDayPlan.dayNumber} Focus
          </span>
          <h4 className="text-sm font-bold text-slate-900 mt-0.5">{currentDayPlan.theme}</h4>
        </div>
        <span className="text-xs font-semibold text-teal-700 bg-white px-3 py-1 rounded-xl border border-teal-200">
          {currentDayPlan.activities?.length || 4} Planned Stops
        </span>
      </div>

      {/* Activity Timeline List */}
      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-teal-200">
        {currentDayPlan.activities?.map((activity, idx) => (
          <div key={idx} className="relative group">
            {/* Timeline Dot */}
            <div className="absolute -left-6 top-1.5 w-5 h-5 rounded-full border-4 border-white bg-teal-600 shadow-xs flex items-center justify-center" />

            {/* Card Content */}
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-soft-sm hover:shadow-soft-md transition-all">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 font-extrabold text-xs flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {activity.time}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    {activity.category}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                  <span className="flex items-center gap-1 text-teal-700 font-bold">
                    <IndianRupee className="w-3 h-3" />
                    ~₹{activity.estimatedCost?.toLocaleString('en-IN')}
                  </span>
                  <span className="flex items-center gap-1">
                    <CloudSun className="w-3.5 h-3.5 text-amber-500" />
                    {activity.weather}
                  </span>
                </div>
              </div>

              {/* Activity Title */}
              <div className="flex items-center justify-between">
                <h5 className="text-base font-bold text-slate-900 group-hover:text-teal-600 transition-colors">
                  {activity.title}
                </h5>
                {activity.placeRef && (
                  <Link
                    to={`/places/${activity.placeRef._id || activity.placeRef}`}
                    className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-0.5"
                  >
                    Details <ChevronRight className="w-3 h-3" />
                  </Link>
                )}
              </div>

              <p className="text-xs text-slate-500 mt-1">{activity.notes}</p>

              {/* Transit & Location footer */}
              <div className="flex flex-wrap items-center gap-3 mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 font-medium">
                <span className="flex items-center gap-1 text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-teal-600" />
                  {activity.location}
                </span>
                <span className="flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded-md">
                  <Navigation className="w-3 h-3 text-teal-600" />
                  {activity.travelDistance} ({activity.travelDuration} drive)
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ItineraryTimeline;