"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import DashboardStats from '@/components/DashboardStats';
import RecommendationTable from '@/components/RecommendationTable';
import BudgetTracker from '@/components/BudgetTracker';
import ResourceDistribution from '@/components/ResourceDistribution';
import NotificationSettings from '@/components/NotificationSettings';
import SetupChecklist from '@/components/SetupChecklist';
import ROICalculator from '@/components/ROICalculator';
import QuickWinsSpotlight from '@/components/QuickWinsSpotlight';
import ActivityFeed from '@/components/ActivityFeed';
import HelpCenter from '@/components/HelpCenter';
import DemoModeToggle from '@/components/DemoModeToggle';
import BeforeAfterComparison from '@/components/BeforeAfterComparison';
import Achievements from '@/components/Achievements';
import ConnectionHealthMonitor from '@/components/ConnectionHealthMonitor';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import Navbar from '../components/Navbar';
import { RefreshCw, Settings, LayoutGrid } from 'lucide-react';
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
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<any[]>(MOCK_DATA);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [activeView, setActiveView] = useState<'overview' | 'detailed'>('overview');

  // Redirect to signin if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  // Check for onboarding (new users)
  useEffect(() => {
    if (status === 'authenticated') {
      const checkOnboarding = async () => {
        // Admins might not need subscriptions to operate (e.g. managing users)
        if (session?.user?.role === 'admin') return;

        try {
          const res = await fetch('/api/subscriptions');
          if (res.ok) {
            const data = await res.json();
            // If user has no subscriptions (owned or accessible), redirect to onboarding
            // UNLESS they explicitly skipped it
            if ((!data.subscriptions || data.subscriptions.length === 0) && !localStorage.getItem('onboarding_skipped')) {
              router.push('/onboarding');
            }
          }
        } catch (error) {
          console.error('Error checking onboarding status:', error);
        }
      };
      checkOnboarding();
    }
  }, [status, session, router]);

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

  // Show loading while checking auth
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (status === 'unauthenticated') {
    return null;
  }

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
            <DemoModeToggle />
            <button
              onClick={() => setActiveView(activeView === 'overview' ? 'detailed' : 'overview')}
              className="inline-flex items-center gap-2 px-4 py-3 bg-white border-2 border-slate-200 text-slate-700 rounded-lg hover:border-slate-300 transition-colors font-semibold"
            >
              <LayoutGrid size={20} />
              {activeView === 'overview' ? 'Detailed View' : 'Overview'}
            </button>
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

        {showOnboarding && (
          <div className="mb-12">
            <SetupChecklist />
          </div>
        )}

        {showSettings && (
          <div className="mb-12">
            <NotificationSettings />
          </div>
        )}

        {loading ? (
          <LoadingSkeleton />
        ) : (
          <>
            {activeView === 'overview' ? (
              <>
                <DashboardStats 
                  totalSavings={totalSavings} 
                  resourceCount={data.length} 
                  riskCount={riskCount} 
                />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
                  <div className="lg:col-span-2">
                    <QuickWinsSpotlight recommendations={data} />
                  </div>
                  <div>
                    <ActivityFeed />
                  </div>
                </div>

                <BudgetTracker currentSpend={currentSpend} monthlyBudget={5000} />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
                  <div className="lg:col-span-2">
                    <BeforeAfterComparison totalSavings={totalSavings} currentSpend={currentSpend} />
                  </div>
                  <div>
                    <ConnectionHealthMonitor />
                  </div>
                </div>

                <RecommendationTable data={data} />
              </>
            ) : (
              <>
                <DashboardStats 
                  totalSavings={totalSavings} 
                  resourceCount={data.length} 
                  riskCount={riskCount} 
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
                  <ROICalculator />
                  <div className="space-y-6">
                    <ActivityFeed />
                    <ConnectionHealthMonitor />
                  </div>
                </div>

                <div className="mb-12">
                  <ResourceDistribution data={data} />
                </div>

                <div className="mb-12">
                  <Achievements />
                </div>

                <div className="mb-12">
                  <HelpCenter />
                </div>

                <RecommendationTable data={data} />
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
