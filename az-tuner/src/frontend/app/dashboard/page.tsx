"use client";

import { useEffect, useState } from 'react';
import DashboardStats from '@/components/DashboardStats';
import RecommendationTable from '@/components/RecommendationTable';
import BudgetTracker from '@/components/BudgetTracker';
import ResourceDistribution from '@/components/ResourceDistribution';
import NotificationSettings from '@/components/NotificationSettings';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import Navbar from '../components/Navbar';
import { RefreshCw, Settings } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MOCK_DATA = [
  {
    resourceId: '/subscriptions/abc/resourceGroups/rg-prod/providers/Microsoft.Compute/virtualMachines/vm-legacy-01',
    resourceName: 'vm-legacy-01',
    resourceType: 'Virtual Machine',
    recommendation: 'Resize or Shutdown',
    description: 'Average CPU utilization below 5% for the past 7 days. Consider downsizing.',
    action: 'Shutdown',
    risk: 'Medium',
    estimatedMonthlySavings: 70.0
  },
  {
    resourceId: '/subscriptions/abc/resourceGroups/rg-data/providers/Microsoft.Compute/disks/disk-temp',
    resourceName: 'disk-temp-log',
    resourceType: 'Disk',
    recommendation: 'Delete Unattached Disk',
    description: 'This managed disk is not attached to any VM and incurring costs.',
    action: 'Delete',
    risk: 'Low',
    estimatedMonthlySavings: 5.0
  },
  {
    resourceId: '/subscriptions/abc/resourceGroups/rg-data/providers/Microsoft.Sql/servers/sql-dev',
    resourceName: 'sql-dev-instance',
    resourceType: 'SQL Database',
    recommendation: 'Right-size SQL Database',
    description: 'Database utilization is consistently low. Consider downsizing tier.',
    action: 'Resize',
    risk: 'High',
    estimatedMonthlySavings: 120.0
  }
];

const TREND_DATA = [
  { month: 'Jan', spending: 4200, optimized: 3800 },
  { month: 'Feb', spending: 4500, optimized: 3900 },
  { month: 'Mar', spending: 4800, optimized: 4000 },
  { month: 'Apr', spending: 5000, optimized: 4100 },
  { month: 'May', spending: 5200, optimized: 4200 },
  { month: 'Jun', spending: 5100, optimized: 4100 },
];

export default function DashboardPage() {
  const [data, setData] = useState<any[]>(MOCK_DATA);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  const fetchData = () => {
    setLoading(true);
    toast.promise(
      fetch('http://localhost:7071/api/recommendations') 
        .then(res => res.json())
        .then(resData => {
          if (Array.isArray(resData) && resData.length > 0) {
             setData(resData);
          }
          setLoading(false);
        })
        .catch(err => {
          console.error("Using Mock Data:", err);
          setLoading(false);
        }),
      {
        loading: 'Scanning your cloud infrastructure...',
        success: 'Analysis complete!',
        error: 'Using demo data',
      }
    );
  };

  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 1500);
  }, []);

  const totalSavings = data.reduce((acc, item) => acc + item.estimatedMonthlySavings, 0);
  const currentSpend = TREND_DATA[TREND_DATA.length - 1].spending;
  
  const riskCount = {
    high: data.filter((i: any) => i.risk === 'High').length,
    medium: data.filter((i: any) => i.risk === 'Medium').length,
    low: data.filter((i: any) => i.risk === 'Low').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Toaster position="top-right" />
      <Navbar />

      <main className="max-w-7xl mx-auto px-8 py-12">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 mb-2">
              Cloud Optimization Dashboard
            </h1>
            <p className="text-lg text-slate-600">
              Real-time insights and recommendations for your Azure infrastructure
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="inline-flex items-center gap-2 px-4 py-3 bg-white border-2 border-slate-200 text-slate-700 rounded-lg hover:border-slate-300 transition-colors font-semibold"
            >
              <Settings size={20} />
              Settings
            </button>
            <button 
              onClick={fetchData}
              disabled={loading}
              className="btn-primary inline-flex items-center gap-3"
            >
              <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
              {loading ? 'Scanning...' : 'Refresh Scan'}
            </button>
          </div>
        </div>

        {showSettings && (
          <div className="mb-12">
            <NotificationSettings />
          </div>
        )}

        {loading ? (
          <LoadingSkeleton />
        ) : (
          <>
            <DashboardStats 
              totalSavings={totalSavings} 
              resourceCount={data.length} 
              riskCount={riskCount} 
            />

            {/* Budget Tracker */}
            <BudgetTracker currentSpend={currentSpend} monthlyBudget={5000} />

            {/* Cost Trend Chart */}
            <div className="card-premium p-8 mb-12">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Cost Trend Analysis</h3>
                  <p className="text-slate-600">Monthly spending vs optimized projection</p>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-slate-600">Actual Spending</span>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-slate-600">Optimized</span>
                  </div>
                </div>
              </div>
              
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={TREND_DATA}>
                  <defs>
                    <linearGradient id="colorSpending" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorOptimized" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="spending" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorSpending)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="optimized" 
                    stroke="#22c55e" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorOptimized)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Resource Distribution */}
            <div className="mb-12">
              <ResourceDistribution data={data} />
            </div>

            <RecommendationTable data={data} />
          </>
        )}
      </main>
    </div>
  );
}
