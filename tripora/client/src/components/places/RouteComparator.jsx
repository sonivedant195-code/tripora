import React, { useState } from 'react';
import {
  Navigation,
  Clock,
  Gauge,
  AlertTriangle,
  CheckCircle2,
  Car,
  ChevronRight,
  Info,
} from 'lucide-react';

const RouteComparator = ({ routeData, activeRouteId, onSelectRoute }) => {
  if (!routeData) {
    return (
      <div className="p-8 text-center bg-slate-50 rounded-3xl border border-slate-200">
        <Navigation className="w-8 h-8 text-slate-400 mx-auto mb-2 animate-bounce" />
        <p className="text-sm font-semibold text-slate-700">Calculating travel routes and traffic conditions...</p>
      </div>
    );
  }

  const { recommendedRoute, alternativeRoutes, origin, destination } = routeData;

  const getTrafficBadge = (condition) => {
    switch (condition) {
      case 'Low':
        return (
          <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Low Traffic
          </span>
        );
      case 'Medium':
        return (
          <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Medium Traffic
          </span>
        );
      case 'High':
        return (
          <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
            <AlertTriangle className="w-3 h-3 text-rose-600" />
            High Traffic
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Route Header Info */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-teal-50/70 border border-teal-200/60 rounded-2xl">
        <div className="flex items-center gap-2 text-xs text-slate-700">
          <span className="font-semibold text-teal-800">From:</span>
          <span className="px-2 py-0.5 bg-white rounded-md font-medium border border-teal-200">
            {origin?.name || "User's Selected Hotel"}
          </span>
          <ChevronRight className="w-4 h-4 text-teal-600" />
          <span className="font-semibold text-teal-800">To:</span>
          <span className="px-2 py-0.5 bg-white rounded-md font-medium border border-teal-200">
            {destination?.name || 'Tourist Attraction'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-teal-800 font-semibold">
          <Info className="w-4 h-4 text-teal-600" />
          <span>Optimal route prioritizes fastest travel duration & traffic reliability</span>
        </div>
      </div>

      {/* Recommended Route Spotlight */}
      <div
        onClick={() => onSelectRoute && onSelectRoute(recommendedRoute.id)}
        className={`p-5 rounded-3xl border-2 cursor-pointer transition-all duration-200 ${
          activeRouteId === recommendedRoute.id
            ? 'border-teal-600 bg-white shadow-soft-md ring-4 ring-teal-500/10'
            : 'border-teal-400/80 bg-white hover:border-teal-600'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-teal-600 text-white flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> RECOMMENDED ROUTE
            </span>
            <span className="text-xs font-semibold text-slate-500">{recommendedRoute.via}</span>
          </div>
          {getTrafficBadge(recommendedRoute.trafficCondition)}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 my-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Estimated Time</p>
              <p className="text-lg font-extrabold text-slate-900">{recommendedRoute.travelTimeMin} mins</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Distance</p>
              <p className="text-lg font-extrabold text-slate-900">{recommendedRoute.distanceKm} km</p>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Traffic Density</p>
              <p className="text-sm font-bold text-slate-800">{recommendedRoute.trafficCondition}</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
          💡 <span className="font-semibold text-slate-700">{recommendedRoute.recommendationReason}</span>{' '}
          {recommendedRoute.description}
        </p>
      </div>

      {/* Alternative Routes Grid */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Alternative Routes Comparison
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {alternativeRoutes.map((route) => {
            const isSelected = activeRouteId === route.id;
            return (
              <div
                key={route.id}
                onClick={() => onSelectRoute && onSelectRoute(route.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-teal-600 bg-teal-50/30 shadow-soft-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-800">{route.name.split('(')[0]}</span>
                  {getTrafficBadge(route.trafficCondition)}
                </div>
                <p className="text-[11px] text-slate-500 truncate mb-3">{route.via}</p>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 font-bold">
                  <span className="text-slate-900">{route.travelTimeMin} mins</span>
                  <span className="text-slate-500">{route.distanceKm} km</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RouteComparator;