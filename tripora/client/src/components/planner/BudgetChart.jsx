import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { IndianRupee, PieChart as ChartIcon, CheckCircle2 } from 'lucide-react';

const BudgetChart = ({ budgetBreakdown }) => {
  if (!budgetBreakdown) return null;

  const {
    hotel = 0,
    food = 0,
    transport = 0,
    activities = 0,
    miscellaneous = 0,
    totalEstimated = 0,
    remaining = 0,
    totalBudget = 0,
    chartData = [],
  } = budgetBreakdown;

  const customTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-xl text-xs shadow-lg space-y-1">
          <p className="font-bold">{data.name}</p>
          <p className="text-teal-300 font-semibold">₹{data.value?.toLocaleString('en-IN')}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft-sm space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Intelligent Budget Planner
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-0.5">Estimated Expense Allocation</h3>
        </div>
        <div className="p-2.5 bg-teal-50 text-teal-600 rounded-2xl">
          <ChartIcon className="w-5 h-5" />
        </div>
      </div>

      {/* Visual Recharts Donut */}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={4}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={customTooltip} />
            <Legend
              verticalAlign="bottom"
              height={36}
              formatter={(value) => <span className="text-xs text-slate-700 font-medium">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Metric Breakdown Table */}
      <div className="space-y-2 text-xs">
        <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
          <span className="text-slate-600 font-medium">Hotel & Accommodations</span>
          <span className="font-bold text-slate-900">₹{hotel.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
          <span className="text-slate-600 font-medium">Food, Cafes & Fine Dining</span>
          <span className="font-bold text-slate-900">₹{food.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
          <span className="text-slate-600 font-medium">Cabs, Transit & Gas</span>
          <span className="font-bold text-slate-900">₹{transport.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
          <span className="text-slate-600 font-medium">Sightseeing & Entry Passes</span>
          <span className="font-bold text-slate-900">₹{activities.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
          <span className="text-slate-600 font-medium">Emergency / Buffer Cushion</span>
          <span className="font-bold text-slate-900">₹{miscellaneous.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Total vs Target Comparison */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
        <div>
          <span className="text-slate-400 font-medium">Total Allocated</span>
          <div className="text-lg font-black text-slate-900">₹{totalEstimated.toLocaleString('en-IN')}</div>
        </div>
        <div className="text-right">
          <span className="text-slate-400 font-medium">Surplus / Remaining</span>
          <div className="text-lg font-black text-emerald-600">₹{remaining.toLocaleString('en-IN')}</div>
        </div>
      </div>
    </div>
  );
};

export default BudgetChart;