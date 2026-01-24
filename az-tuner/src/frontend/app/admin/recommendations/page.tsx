'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { TrendingUp, AlertTriangle, CheckCircle2, XCircle, DollarSign, Search } from 'lucide-react';
import toast from 'react-hot-toast';

interface Recommendation {
  id: string;
  resourceName: string;
  resourceType: string;
  resourceGroup: string;
  region: string;
  recommendation: string;
  description: string;
  category: string;
  risk: string;
  status: string;
  estimatedMonthlySavings: number | null;
  estimatedAnnualSavings: number | null;
  createdAt: string;
  subscription: {
    azureSubscriptionName: string | null;
    azureSubscriptionId: string;
    owner: {
      name: string | null;
      email: string;
    };
  };
}

export default function AdminRecommendationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [filteredRecs, setFilteredRecs] = useState<Recommendation[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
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
      fetchRecommendations();
    }
  }, [status, session, statusFilter]);

  useEffect(() => {
    let filtered = recommendations;

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(rec => rec.category === categoryFilter);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        rec =>
          rec.resourceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          rec.recommendation.toLowerCase().includes(searchQuery.toLowerCase()) ||
          rec.subscription.azureSubscriptionName?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredRecs(filtered);
  }, [searchQuery, categoryFilter, recommendations]);

  const fetchRecommendations = async () => {
    try {
      const response = await fetch(`/api/admin/recommendations?status=${statusFilter}`);
      if (response.ok) {
        const data = await response.json();
        setRecommendations(data.recommendations || []);
        setFilteredRecs(data.recommendations || []);
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      toast.error('Failed to load recommendations');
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

  const totalSavings = recommendations.reduce(
    (sum, rec) => sum + (rec.estimatedMonthlySavings || 0),
    0
  );

  const riskCounts = {
    High: recommendations.filter(r => r.risk === 'High').length,
    Medium: recommendations.filter(r => r.risk === 'Medium').length,
    Low: recommendations.filter(r => r.risk === 'Low').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">All Recommendations</h1>
          <p className="text-gray-600 mt-1">
            {recommendations.length} recommendations across all subscriptions
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <DollarSign className="text-green-600" size={24} />
              <div>
                <div className="text-2xl font-bold text-green-600">
                  ${totalSavings.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Monthly Potential</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-600" size={24} />
              <div>
                <div className="text-2xl font-bold text-red-600">{riskCounts.High}</div>
                <div className="text-sm text-gray-600">High Risk</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-orange-600" size={24} />
              <div>
                <div className="text-2xl font-bold text-orange-600">{riskCounts.Medium}</div>
                <div className="text-sm text-gray-600">Medium Risk</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-blue-600" size={24} />
              <div>
                <div className="text-2xl font-bold text-blue-600">{riskCounts.Low}</div>
                <div className="text-sm text-gray-600">Low Risk</div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex items-center gap-2">
              <Search className="text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search recommendations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="active">Active</option>
              <option value="applied">Applied</option>
              <option value="dismissed">Dismissed</option>
              <option value="all">All Statuses</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              <option value="cost">Cost</option>
              <option value="performance">Performance</option>
              <option value="security">Security</option>
              <option value="reliability">Reliability</option>
            </select>
          </div>
        </div>

        {/* Recommendations List */}
        <div className="space-y-4">
          {filteredRecs.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
              <TrendingUp className="mx-auto text-gray-400 mb-4" size={48} />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No recommendations found
              </h3>
              <p className="text-gray-600">
                {statusFilter === 'active' 
                  ? 'No active recommendations. Run a scan to discover optimization opportunities.'
                  : 'Try adjusting your filters'}
              </p>
            </div>
          ) : (
            filteredRecs.map((rec) => (
              <div
                key={rec.id}
                className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {rec.recommendation}
                      </h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          rec.risk === 'High'
                            ? 'bg-red-100 text-red-700'
                            : rec.risk === 'Medium'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {rec.risk} Risk
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                        {rec.category}
                      </span>
                    </div>
                    <p className="text-gray-700 mb-3">{rec.description}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <span>📦 {rec.resourceName}</span>
                      <span>·</span>
                      <span>🏷️ {rec.resourceType}</span>
                      <span>·</span>
                      <span>📍 {rec.region}</span>
                      <span>·</span>
                      <span>
                        🔗 {rec.subscription.azureSubscriptionName || rec.subscription.azureSubscriptionId}
                      </span>
                      <span>·</span>
                      <span>👤 {rec.subscription.owner.name || rec.subscription.owner.email}</span>
                    </div>
                  </div>
                  <div className="text-right ml-6">
                    {rec.estimatedMonthlySavings !== null && (
                      <div className="text-2xl font-bold text-green-600">
                        ${rec.estimatedMonthlySavings}
                        <span className="text-sm text-gray-600">/mo</span>
                      </div>
                    )}
                    {rec.estimatedAnnualSavings !== null && (
                      <div className="text-sm text-gray-600">
                        ${rec.estimatedAnnualSavings}/yr
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
