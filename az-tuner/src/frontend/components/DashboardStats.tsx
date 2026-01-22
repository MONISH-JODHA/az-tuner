import React from 'react';
import { TrendingUp, DollarSign, Server, AlertTriangle, ShieldCheck } from 'lucide-react';

interface StatsProps {
  totalSavings: number;
  resourceCount: number;
  riskCount: { high: number; medium: number; low: number };
}

export default function DashboardStats({ totalSavings, resourceCount, riskCount }: StatsProps) {
  const healthScore = Math.max(0, 100 - (riskCount.high * 5) - (riskCount.medium * 2));
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
      
      {/* Total Savings */}
      <div className="card-premium p-6 border-t-4 border-pink-500">
        <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-pink-50 rounded-xl">
            <DollarSign className="text-pink-600" size={24} strokeWidth={2.5} />
          </div>
          <div className="flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold">
            <TrendingUp size={12} />
            12%
          </div>
        </div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
          Potential Savings
        </h3>
        <p className="text-4xl font-extrabold text-slate-900 mb-1">
          ${totalSavings.toLocaleString()}
        </p>
        <p className="text-sm text-slate-500">per month</p>
      </div>

      {/* Resources */}
      <div className="card-premium p-6 border-t-4 border-blue-500">
        <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-blue-50 rounded-xl">
            <Server className="text-blue-600" size={24} strokeWidth={2.5} />
          </div>
        </div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
          Scanned Assets
        </h3>
        <p className="text-4xl font-extrabold text-slate-900 mb-1">
          {resourceCount}
        </p>
        <p className="text-sm text-slate-500">across 4 regions</p>
      </div>

      {/* Risks */}
      <div className="card-premium p-6 border-t-4 border-amber-500">
        <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-amber-50 rounded-xl">
            <AlertTriangle className="text-amber-600" size={24} strokeWidth={2.5} />
          </div>
        </div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
          Critical Risks
        </h3>
        <p className="text-4xl font-extrabold text-slate-900 mb-1">
          {riskCount.high}
        </p>
        <p className="text-sm">
          <span className="text-amber-600 font-semibold">{riskCount.medium} medium</span>
          <span className="text-slate-300 mx-2">•</span>
          <span className="text-emerald-600 font-semibold">{riskCount.low} low</span>
        </p>
      </div>

      {/* Health Score */}
      <div className="card-premium p-6 border-t-4 border-indigo-500">
        <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-indigo-50 rounded-xl">
            <ShieldCheck className="text-indigo-600" size={24} strokeWidth={2.5} />
          </div>
        </div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
          Health Score
        </h3>
        <div className="flex items-baseline gap-2 mb-3">
          <p className="text-4xl font-extrabold text-slate-900">{healthScore}</p>
          <span className="text-xl font-bold text-slate-400">/100</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-1000"
            style={{ width: `${healthScore}%` }}
          ></div>
        </div>
      </div>

    </div>
  );
}
