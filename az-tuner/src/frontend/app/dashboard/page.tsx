"use client";

import { useEffect, useState } from 'react';
import DashboardStats from '@/components/DashboardStats';
import RecommendationTable from '@/components/RecommendationTable';
import Navbar from '../components/Navbar';
import { RefreshCw } from 'lucide-react';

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
  }
];

export default function DashboardPage() {
  const [data, setData] = useState<any[]>(MOCK_DATA);
  const [loading, setLoading] = useState(false);

  const fetchData = () => {
    setLoading(true);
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
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalSavings = data.reduce((acc, item) => acc + item.estimatedMonthlySavings, 0);
  const riskCount = {
    high: data.filter((i: any) => i.risk === 'High').length,
    medium: data.filter((i: any) => i.risk === 'Medium').length,
    low: data.filter((i: any) => i.risk === 'Low').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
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
          
          <button 
            onClick={fetchData}
            disabled={loading}
            className="btn-primary inline-flex items-center gap-3"
          >
            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Scanning...' : 'Refresh Scan'}
          </button>
        </div>

        <DashboardStats 
          totalSavings={totalSavings} 
          resourceCount={data.length} 
          riskCount={riskCount} 
        />

        <RecommendationTable data={data} />
      </main>
    </div>
  );
}
