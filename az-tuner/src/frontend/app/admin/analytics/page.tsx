'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { TrendingUp, DollarSign, AlertCircle, BarChart3 } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface AnalyticsData {
  categoryBreakdown: Array<{
    category: string;
    count: number;
    monthlySavings: number;
    annualSavings: number;
  }>;
  riskBreakdown: Array<{
    risk: string;
    count: number;
    monthlySavings: number;
  }>;
  typeBreakdown: Array<{
    type: string;
    count: number;
    monthlySavings: number;
  }>;
  topRecommendations: Array<{
    recommendation: string;
    estimatedMonthlySavings: number;
    risk: string;
    category: string;
  }>;
}

const COLORS = {
  cost: '#10b981',
  performance: '#3b82f6',
  security: '#f59e0b',
  reliability: '#8b5cf6',
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#3b82f6',
};

export default function AdminAnalyticsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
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
      fetchAnalytics();
    }
  }, [status, session]);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/admin/analytics');
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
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

  const totalSavings = analytics?.categoryBreakdown.reduce(
    (sum, cat) => sum + cat.monthlySavings,
    0
  ) || 0;

  const totalRecommendations = analytics?.categoryBreakdown.reduce(
    (sum, cat) => sum + cat.count,
    0
  ) || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Cross-subscription insights and trending data
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <DollarSign className="text-green-600" size={32} />
              <div>
                <div className="text-3xl font-bold text-green-600">
                  ${totalSavings.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Total Monthly Savings Potential</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-blue-600" size={32} />
              <div>
                <div className="text-3xl font-bold text-blue-600">{totalRecommendations}</div>
                <div className="text-sm text-gray-600">Active Recommendations</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <BarChart3 className="text-purple-600" size={32} />
              <div>
                <div className="text-3xl font-bold text-purple-600">
                  {analytics?.categoryBreakdown.length || 0}
                </div>
                <div className="text-sm text-gray-600">Categories</div>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Cost Savings by Category */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Savings by Category
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics?.categoryBreakdown || []}
                  dataKey="monthlySavings"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry) => `$${entry.monthlySavings}`}
                >
                  {analytics?.categoryBreakdown.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[entry.category as keyof typeof COLORS] || '#6b7280'}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Recommendations by Risk */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recommendations by Risk Level
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics?.riskBreakdown || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="risk" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" name="Count">
                  {analytics?.riskBreakdown.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[entry.risk as keyof typeof COLORS] || '#6b7280'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Top Resource Types */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Top 10 Resource Types
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics?.typeBreakdown || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="type" type="category" width={150} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#3b82f6" name="Recommendations" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Top Recommendations by Savings */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Top 10 Recommendations by Savings
            </h3>
            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {analytics?.topRecommendations.map((rec, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1 mr-4">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {rec.recommendation}
                    </div>
                    <div className="flex gap-2 mt-1">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          rec.risk === 'High'
                            ? 'bg-red-100 text-red-700'
                            : rec.risk === 'Medium'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {rec.risk}
                      </span>
                      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-purple-100 text-purple-700">
                        {rec.category}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600">
                      ${rec.estimatedMonthlySavings}
                    </div>
                    <div className="text-xs text-gray-500">/month</div>
                  </div>
                </div>
              )) || (
                <p className="text-gray-500 text-center py-8">
                  No recommendations available
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Category Details Table */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Detailed Category Breakdown
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Count
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Monthly Savings
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Annual Savings
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {analytics?.categoryBreakdown.map((category, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-medium text-gray-900 capitalize">
                        {category.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {category.count}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                      ${category.monthlySavings.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                      ${category.annualSavings.toLocaleString()}
                    </td>
                  </tr>
                )) || (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                      No data available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
