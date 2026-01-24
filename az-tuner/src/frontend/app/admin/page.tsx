'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Users, Database, TrendingUp, Activity, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AdminStats {
  users: { total: number };
  subscriptions: { total: number; active: number; inactive: number };
  recommendations: { total: number; active: number; dismissed: number };
  scans: { total: number; completed: number; failed: number; successRate: string };
  savings: { totalMonthly: number; totalAnnual: number };
}

interface RecentActivity {
  id: string;
  action: string;
  user: string;
  details: any;
  timestamp: string;
}

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [activity, setActivity] = useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (status === 'authenticated' && session?.user?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [status, session, router]);

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role === 'admin') {
      fetchAdminStats();
    }
  }, [status, session]);

  const fetchAdminStats = async () => {
    try {
      const response = await fetch('/api/admin/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        setActivity(data.recentActivity || []);
      }
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">
            System-wide analytics and management
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={stats?.users.total || 0}
            icon={<Users className="text-blue-600" size={24} />}
            link="/admin/users"
          />
          <StatCard
            title="Active Subscriptions"
            value={stats?.subscriptions.active || 0}
            subtitle={`${stats?.subscriptions.total || 0} total`}
            icon={<Database className="text-green-600" size={24} />}
            link="/admin/subscriptions"
          />
          <StatCard
            title="Active Recommendations"
            value={stats?.recommendations.active || 0}
            subtitle={`${stats?.recommendations.total || 0} total`}
            icon={<TrendingUp className="text-purple-600" size={24} />}
            link="/admin/recommendations"
          />
          <StatCard
            title="Monthly Savings Potential"
            value={`$${(stats?.savings.totalMonthly || 0).toLocaleString()}`}
            subtitle={`$${(stats?.savings.totalAnnual || 0).toLocaleString()}/year`}
            icon={<TrendingUp className="text-green-600" size={24} />}
            link="/admin/analytics"
          />
        </div>

        {/* Scan Success Rate */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Scan Statistics</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total Scans:</span>
                <span className="font-semibold">{stats?.scans.total || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-green-600" />
                  Completed:
                </span>
                <span className="font-semibold text-green-600">{stats?.scans.completed || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 flex items-center gap-2">
                  <AlertCircle size={16} className="text-red-600" />
                  Failed:
                </span>
                <span className="font-semibold text-red-600">{stats?.scans.failed || 0}</span>
              </div>
              <div className="pt-3 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Success Rate:</span>
                  <span className="font-semibold text-blue-600">{stats?.scans.successRate || '0%'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-sm p-6 lg:col-span-2">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              <Link
                href="/admin/users"
                className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all"
              >
                <Users className="text-blue-600 mb-2" size={24} />
                <div className="font-semibold">Manage Users</div>
                <div className="text-sm text-gray-600">View and update roles</div>
              </Link>
              <Link
                href="/admin/subscriptions"
                className="p-4 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all"
              >
                <Database className="text-green-600 mb-2" size={24} />
                <div className="font-semibold">Subscriptions</div>
                <div className="text-sm text-gray-600">Monitor all accounts</div>
              </Link>
              <Link
                href="/admin/analytics"
                className="p-4 border-2 border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all"
              >
                <TrendingUp className="text-purple-600 mb-2" size={24} />
                <div className="font-semibold">Analytics</div>
                <div className="text-sm text-gray-600">Cross-subscription insights</div>
              </Link>
              <Link
                href="/subscriptions"
                className="p-4 border-2 border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-all"
              >
                <Activity className="text-orange-600 mb-2" size={24} />
                <div className="font-semibold">View All Data</div>
                <div className="text-sm text-gray-600">Platform overview</div>
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {activity.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No recent activity</p>
            ) : (
              activity.map((item) => (
                <div key={item.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg">
                  <Activity size={18} className="text-gray-400 mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{item.user}</span>
                      <span className="text-gray-600">·</span>
                      <span className="text-sm text-gray-600">{item.action.replace(/_/g, ' ')}</span>
                    </div>
                    {item.details && (
                      <p className="text-sm text-gray-600 mt-1">{typeof item.details === 'string' ? item.details : JSON.stringify(item.details)}</p>
                    )}
                    <span className="text-xs text-gray-500">
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  link,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  link?: string;
}) {
  const Content = () => (
    <>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-600">{title}</span>
        {icon}
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      {subtitle && <div className="text-sm text-gray-500 mt-1">{subtitle}</div>}
    </>
  );

  if (link) {
    return (
      <Link href={link} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
        <Content />
      </Link>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <Content />
    </div>
  );
}
