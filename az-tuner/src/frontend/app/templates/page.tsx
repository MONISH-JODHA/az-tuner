'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import TemplateCard from '@/components/TemplateCard';
import { Search, Filter, TrendingDown, Shield, CheckCircle, Zap } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  icon?: string;
  isPremium: boolean;
  usageCount: number;
  averageTimeSaved?: number;
  estimatedImpact?: string;
  tags: string[];
  isApplied?: boolean;
  appliedCount?: number;
  appliedSubscriptions?: string[];
}

interface Subscription {
  id: string;
  subscriptionName: string;
  subscriptionId: string;
}

export default function TemplatesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [templates, setTemplates] = useState<Template[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingTemplateId, setApplyingTemplateId] = useState<string | null>(null);
  const [selectedSubscription, setSelectedSubscription] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [templateToApply, setTemplateToApply] = useState<Template | null>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  // Fetch templates and subscriptions
  useEffect(() => {
    if (status === 'authenticated') {
      fetchData();
    }
  }, [status]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch templates
      const templatesRes = await fetch('/api/templates');
      const templatesData = await templatesRes.json();

      // Fetch subscriptions
      const subscriptionsRes = await fetch('/api/subscriptions');
      const subscriptionsData = await subscriptionsRes.json();

      setTemplates(templatesData.templates || []);
      setSubscriptions(subscriptionsData.subscriptions || []);
      
      // Set first subscription as default
      if (subscriptionsData.subscriptions?.length > 0) {
        setSelectedSubscription(subscriptionsData.subscriptions[0].id);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyClick = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    if (!template) return;

    setTemplateToApply(template);
    setShowApplyModal(true);
  };

  const handleApplyConfirm = async () => {
    if (!templateToApply || !selectedSubscription) {
      toast.error('Please select a subscription');
      return;
    }

    setApplyingTemplateId(templateToApply.id);
    try {
      const response = await fetch('/api/templates/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: templateToApply.id,
          subscriptionId: selectedSubscription,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || 'Template applied successfully!');
        await fetchData(); // Refresh data
        setShowApplyModal(false);
        setTemplateToApply(null);
      } else {
        toast.error(data.error || 'Failed to apply template');
      }
    } catch (error) {
      console.error('Error applying template:', error);
      toast.error('Failed to apply template');
    } finally {
      setApplyingTemplateId(null);
    }
  };

  // Filter templates
  const filteredTemplates = templates.filter((template) => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = categoryFilter === 'all' || template.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Group templates by category
  const templatesByCategory: Record<string, Template[]> = {
    cost_optimization: [],
    security_hardening: [],
    compliance: [],
    performance: [],
  };

  filteredTemplates.forEach((template) => {
    if (templatesByCategory[template.category]) {
      templatesByCategory[template.category].push(template);
    }
  });

  const categoryIcons: Record<string, React.ReactNode> = {
    cost_optimization: <TrendingDown size={20} />,
    security_hardening: <Shield size={20} />,
    compliance: <CheckCircle size={20} />,
    performance: <Zap size={20} />,
  };

  const categoryNames: Record<string, string> = {
    cost_optimization: 'Cost Optimization',
    security_hardening: 'Security Hardening',
    compliance: 'Compliance',
    performance: 'Performance',
  };

  if (loading || status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Recommendation Templates</h1>
          <p className="text-gray-600">
            Apply pre-built templates to quickly optimize your Azure resources
          </p>
        </div>

        {/* Filters & Search */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none"
              >
                <option value="all">All Categories</option>
                <option value="cost_optimization">Cost Optimization</option>
                <option value="security_hardening">Security Hardening</option>
                <option value="compliance">Compliance</option>
                <option value="performance">Performance</option>
              </select>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200">
            {Object.entries(templatesByCategory).map(([category, temps]) => (
              <div key={category} className="text-center">
                <div className="flex items-center justify-center gap-2 text-gray-600 mb-1">
                  {categoryIcons[category]}
                  <span className="text-sm font-medium">{categoryNames[category]}</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">{temps.length}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Templates Grid */}
        {filteredTemplates.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No templates found matching your criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onApply={handleApplyClick}
                isApplying={applyingTemplateId === template.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Apply Modal */}
      {showApplyModal && templateToApply && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">Apply Template</h3>
            <p className="text-sm text-gray-600 mb-4">
              Apply <span className="font-medium">{templateToApply.name}</span> to:
            </p>

            {subscriptions.length === 0 ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-yellow-800">
                  No subscriptions found. Please add an Azure subscription first.
                </p>
              </div>
            ) : (
              <select
                value={selectedSubscription}
                onChange={(e) => setSelectedSubscription(e.target.value)}
                className="w-full mb-4 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {subscriptions.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.subscriptionName || sub.subscriptionId}
                  </option>
                ))}
              </select>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowApplyModal(false);
                  setTemplateToApply(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleApplyConfirm}
                disabled={!selectedSubscription || applyingTemplateId !== null}
                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:bg-purple-300 disabled:cursor-not-allowed"
              >
                {applyingTemplateId ? 'Applying...' : 'Apply'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
