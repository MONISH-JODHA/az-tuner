'use client';

import React, { useEffect, useState } from 'react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { ArrowUp, ArrowDown, DollarSign, Percent, Activity } from 'lucide-react';
import toast from 'react-hot-toast';

interface TrendData {
  date: string;
  spend: number;
  potentialSavings: number;
  realizedSavings: number;
  riCoverage: number;
}

interface FinOpsMetrics {
  totalSpend: number;
  totalSavingsPotential: number;
  totalRealizedSavings: number;
  avgRiCoverage: number;
  spendTrend: number;
  resourceTypeBreakdown: { name: string; value: number; color: string; }[];
}

export default function FinOpsDashboard({ startDate, endDate }: { startDate?: Date, endDate?: Date }) {
  const [trends, setTrends] = useState<TrendData[]>([]);
  const [metrics, setMetrics] = useState<FinOpsMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (startDate) params.append('from', startDate.toISOString());
    if (endDate) params.append('to', endDate.toISOString());

    fetch(`/api/finops/metrics?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        setTrends(data.trends || []);
        setMetrics(data.metrics);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        toast.error('Failed to load FinOps metrics');
        setLoading(false);
      });
  }, [startDate, endDate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!metrics) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI Cards */}
        <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Spend (30d)</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                ${(metrics.totalSpend / 1000).toFixed(1)}k
              </h3>
            </div>
            <div className={`p-2 rounded-lg ${metrics.spendTrend > 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
              <DollarSign size={20} />
            </div>
          </div>
          <div className="flex items-center text-sm">
            {metrics.spendTrend > 0 ? (
              <span className="text-red-600 flex items-center font-medium">
                <ArrowUp size={14} className="mr-1" />
                {Math.abs(metrics.spendTrend).toFixed(1)}%
              </span>
            ) : (
              <span className="text-green-600 flex items-center font-medium">
                <ArrowDown size={14} className="mr-1" />
                {Math.abs(metrics.spendTrend).toFixed(1)}%
              </span>
            )}
            <span className="text-slate-400 ml-2">vs prev 30 days</span>
          </div>
        </div>

        <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-slate-500">Realized Savings</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                ${(metrics.totalRealizedSavings / 1000).toFixed(1)}k
              </h3>
            </div>
            <div className="p-2 rounded-lg bg-green-50 text-green-600">
              <Activity size={20} />
            </div>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-2">
            <div 
              className="bg-green-500 h-2 rounded-full" 
              style={{ width: `${(metrics.totalRealizedSavings / metrics.totalSavingsPotential) * 100}%` }}
            ></div>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            {Math.round((metrics.totalRealizedSavings / metrics.totalSavingsPotential) * 100)}% of potential realized
          </p>
        </div>

        <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-slate-500">Avg RI Coverage</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                {metrics.avgRiCoverage}%
              </h3>
            </div>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <Percent size={20} />
            </div>
          </div>
          <div className="text-sm text-slate-500">
            Target: 80% <span className="text-amber-500 ml-2">(Gap: {80 - metrics.avgRiCoverage}%)</span>
          </div>
        </div>

        <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-slate-500">Unused Budget</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                $12.4k
              </h3>
            </div>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <DollarSign size={20} />
            </div>
          </div>
          <div className="text-sm text-slate-500">
            Forecasted surplus based on current run rate
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Trend Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Spend vs. Savings Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#82ca9d" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  stroke="#94A3B8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#94A3B8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend />
                <Area type="monotone" dataKey="spend" stroke="#8884d8" fillOpacity={1} fill="url(#colorSpend)" name="Daily Spend" strokeWidth={2} />
                <Area type="monotone" dataKey="potentialSavings" stroke="#82ca9d" fillOpacity={1} fill="url(#colorSavings)" name="Savings Potential" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resource Breakdown */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Cost by Resource Type</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.resourceTypeBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {metrics.resourceTypeBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-4">
            {metrics.resourceTypeBreakdown.map((item, index) => (
              <div key={index} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-slate-600">{item.name}</span>
                </div>
                <span className="font-medium text-slate-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
       <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-6">RI Coverage Trend</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  stroke="#94A3B8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#94A3B8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="riCoverage" stroke="#8884d8" name="RI Coverage %" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
       </div>
    </div>
  );
}
