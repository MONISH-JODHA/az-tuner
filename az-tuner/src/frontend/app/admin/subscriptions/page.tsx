'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Database, Activity, AlertCircle, CheckCircle2, Search, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

interface Subscription {
  id: string;
  azureSubscriptionId: string;
  azureSubscriptionName: string | null;
  tenantId: string;
  ownerId: string;
  status: string;
  lastSync: string | null;
  createdAt: string;
  owner: {
    name: string | null;
    email: string;
  };
  _count: {
    access: number;
    recommendations: number;
    scanHistory: number;
  };
}

export default function AdminSubscriptionsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [filteredSubs, setFilteredSubs] = useState<Subscription[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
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
      fetchSubscriptions();
    }
  }, [status, session]);

  useEffect(() => {
    let filtered = subscriptions;

    if (statusFilter !== 'all') {
      filtered = filtered.filter(sub => sub.status === statusFilter);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        sub =>
          sub.azureSubscriptionName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          sub.azureSubscriptionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
          sub.owner.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredSubs(filtered);
  }, [searchQuery, statusFilter, subscriptions]);

  const fetchSubscriptions = async () => {
    try {
      const response = await fetch('/api/subscriptions');
      if (response.ok) {
        const data = await response.json();
        setSubscriptions(data.subscriptions || []);
        setFilteredSubs(data.subscriptions || []);
      }
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      toast.error('Failed to load subscriptions');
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

  const statusCounts = {
    all: subscriptions.length,
    active: subscriptions.filter(s => s.status === 'active').length,
    inactive: subscriptions.filter(s => s.status === 'inactive').length,
    error: subscriptions.filter(s => s.status === 'error').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">All Subscriptions</h1>
          <p className="text-gray-600 mt-1">
            Monitor and manage all Azure subscriptions across the platform
          </p>
        </div>

        {/* Stats and Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <button
            onClick={() => setStatusFilter('all')}
            className={`p-4 rounded-lg border-2 transition-all ${
              statusFilter === 'all'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="text-2xl font-bold text-gray-900">{statusCounts.all}</div>
            <div className="text-sm text-gray-600">All Subscriptions</div>
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`p-4 rounded-lg border-2 transition-all ${
              statusFilter === 'active'
                ? 'border-green-500 bg-green-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="text-2xl font-bold text-green-600">{statusCounts.active}</div>
            <div className="text-sm text-gray-600">Active</div>
          </button>
          <button
            onClick={() => setStatusFilter('inactive')}
            className={`p-4 rounded-lg border-2 transition-all ${
              statusFilter === 'inactive'
                ? 'border-orange-500 bg-orange-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="text-2xl font-bold text-orange-600">{statusCounts.inactive}</div>
            <div className="text-sm text-gray-600">Inactive</div>
          </button>
          <button
            onClick={() => setStatusFilter('error')}
            className={`p-4 rounded-lg border-2 transition-all ${
              statusFilter === 'error'
                ? 'border-red-500 bg-red-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="text-2xl font-bold text-red-600">{statusCounts.error}</div>
            <div className="text-sm text-gray-600">Errors</div>
          </button>
        </div>

        {/* Search */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center gap-2">
            <Search className="text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by name, subscription ID, or owner email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Subscriptions List */}
        <div className="space-y-4">
          {filteredSubs.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
              <Database className="mx-auto text-gray-400 mb-4" size={48} />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No subscriptions found
              </h3>
              <p className="text-gray-600">
                {searchQuery || statusFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'No subscriptions have been connected yet'}
              </p>
            </div>
          ) : (
            filteredSubs.map((sub) => (
              <div
                key={sub.id}
                className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {sub.azureSubscriptionName || 'Unnamed Subscription'}
                      </h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          sub.status === 'active'
                            ? 'bg-green-100 text-green-700'
                            : sub.status === 'error'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {sub.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{sub.azureSubscriptionId}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        👤 {sub.owner.name || sub.owner.email}
                      </span>
                      <span>·</span>
                      <span>{sub._count.access} user(s) with access</span>
                      <span>·</span>
                      <span>{sub._count.recommendations} recommendation(s)</span>
                      <span>·</span>
                      <span>{sub._count.scanHistory} scan(s)</span>
                    </div>
                    {sub.lastSync && (
                      <p className="text-xs text-gray-500 mt-2">
                        Last synced: {new Date(sub.lastSync).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => router.push(`/subscriptions/${sub.id}`)}
                      className="px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      View Details
                    </button>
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
