import React from 'react';

export const CardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-soft-sm animate-pulse">
    <div className="h-52 bg-slate-200" />
    <div className="p-5 space-y-3">
      <div className="flex justify-between items-center">
        <div className="h-4 bg-slate-200 rounded w-1/4" />
        <div className="h-4 bg-slate-200 rounded w-12" />
      </div>
      <div className="h-6 bg-slate-200 rounded w-3/4" />
      <div className="h-4 bg-slate-200 rounded w-full" />
      <div className="h-4 bg-slate-200 rounded w-2/3" />
      <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
        <div className="h-6 bg-slate-200 rounded w-20" />
        <div className="h-9 bg-slate-200 rounded-xl w-24" />
      </div>
    </div>
  </div>
);

export const WeatherSkeleton = () => (
  <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-soft-sm animate-pulse space-y-4">
    <div className="flex justify-between items-center">
      <div className="h-6 bg-slate-200 rounded w-32" />
      <div className="h-8 bg-slate-200 rounded w-20" />
    </div>
    <div className="flex items-center gap-4">
      <div className="w-16 h-16 rounded-full bg-slate-200" />
      <div className="space-y-2">
        <div className="h-10 bg-slate-200 rounded w-24" />
        <div className="h-4 bg-slate-200 rounded w-32" />
      </div>
    </div>
    <div className="grid grid-cols-4 gap-2 pt-4 border-t border-slate-100">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-12 bg-slate-200 rounded-xl" />
      ))}
    </div>
  </div>
);

export default { CardSkeleton, WeatherSkeleton };