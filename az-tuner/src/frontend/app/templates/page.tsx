'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import TemplateCard from '@/components/TemplateCard';
import { Search, Filter, TrendingDown, Shield, CheckCircle, Zap, Plus, Layout, User } from 'lucide-react';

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
  isOwned?: boolean;
  isPublic?: boolean;
  config?: string;
}

interface Subscription {
  id: string;
  subscriptionName: string;
  subscriptionId: string;
}

export default function TemplatesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'marketplace' | 'mine'>('marketplace');
  const [templates, setTemplates] = useState<Template[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modals State
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [templateToApply, setTemplateToApply] = useState<Template | null>(null);
  const [applyingTemplateId, setApplyingTemplateId] = useState<string | null>(null);
  const [selectedSubscription, setSelectedSubscription] = useState<string>('');

  const [showManageModal, setShowManageModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [templateForm, setTemplateForm] = useState({
      name: '',
      description: '',
      category: 'cost_optimization',
      config: JSON.stringify({ threshold: 10 }, null, 2),
      isPublic: false
  });
  const [isSaving, setIsSaving] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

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
      const templatesRes = await fetch('/api/templates');
      const templatesData = await templatesRes.json();
      const subscriptionsRes = await fetch('/api/subscriptions');
      const subscriptionsData = await subscriptionsRes.json();

      setTemplates(templatesData.templates || []);
      setSubscriptions(subscriptionsData.subscriptions || []);
      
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

  // Filter Logic
  const filteredTemplates = templates.filter((template) => {
    // Tab Filter
    // Tab Filter
    if (activeTab === 'marketplace') {
        // Show public templates (System or User Public)
        if (!template.isPublic && !(template as any).isSystem) return false;
    } else {
        // Mine: Show only Owned
        if (!template.isOwned) return false;
    }

    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = categoryFilter === 'all' || template.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });


  // Actions
  const handleApplyClick = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    if (!template) return;
    setTemplateToApply(template);
    setShowApplyModal(true);
  };

  const handleApplyConfirm = async () => {
    if (!templateToApply || !selectedSubscription) return;
    setApplyingTemplateId(templateToApply.id);
    try {
      const response = await fetch('/api/templates/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId: templateToApply.id, subscriptionId: selectedSubscription }),
      });
      const data = await response.json();
      if (response.ok) {
        toast.success(data.message || 'Template applied successfully!');
        await fetchData();
        setShowApplyModal(false);
        setTemplateToApply(null);
      } else {
        toast.error(data.error || 'Failed to apply template');
      }
    } catch (error) { toast.error('Failed to apply template'); } 
    finally { setApplyingTemplateId(null); }
  };

  const handleCreateClick = () => {
      setEditingTemplate(null);
      setTemplateForm({ name: '', description: '', category: 'cost_optimization', config: JSON.stringify({ threshold: 10 }, null, 2), isPublic: false });
      setShowManageModal(true);
  };

  const handleEditClick = (id: string) => {
      const t = templates.find(temp => temp.id === id);
      if (!t) return;
      setEditingTemplate(t);
      setTemplateForm({
          name: t.name,
          description: t.description,
          category: t.category,
          config: t.config || JSON.stringify({}, null, 2),
          isPublic: t.isPublic || false
      });
      setShowManageModal(true);
  };

  const handleDeleteClick = async (id: string) => {
      if(!confirm('Are you sure you want to delete this template?')) return;
      try {
          const res = await fetch(`/api/templates/manage?id=${id}`, { method: 'DELETE' });
          if(res.ok) {
              toast.success('Template deleted');
              fetchData();
          } else {
              toast.error('Failed to delete');
          }
      } catch(e) { toast.error('Error deleting'); }
  };

  const handleSaveTemplate = async () => {
      setIsSaving(true);
      try {
          const method = editingTemplate ? 'PUT' : 'POST';
          const body = { ...templateForm, id: editingTemplate?.id };
          
          const res = await fetch('/api/templates/manage', {
              method,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body)
          });
          
          if(res.ok) {
              toast.success(`Template ${editingTemplate ? 'updated' : 'created'}`);
              setShowManageModal(false);
              fetchData();
          } else {
              const data = await res.json();
              toast.error(data.error || 'Failed to save');
          }
      } catch(e) { toast.error('Error saving'); }
      finally { setIsSaving(false); }
  };

  if (loading || status === 'loading') {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Recommendation Templates</h1>
            <p className="text-gray-600">Apply pre-built templates or create your own custom policies.</p>
          </div>
          {activeTab === 'mine' && (
              <button 
                onClick={handleCreateClick}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg flex items-center gap-2 hover:bg-purple-700 transition"
              >
                  <Plus size={20} /> Create Template
              </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
            <button
                onClick={() => setActiveTab('marketplace')}
                className={`pb-3 px-4 font-medium flex items-center gap-2 transition-colors ${activeTab === 'marketplace' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <Layout size={18} /> Marketplace
            </button>
            <button
                onClick={() => setActiveTab('mine')}
                className={`pb-3 px-4 font-medium flex items-center gap-2 transition-colors ${activeTab === 'mine' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <User size={18} /> My Templates
            </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="relative">
               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
               <input
                 type="text"
                 placeholder="Search templates..."
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
               />
             </div>
             <div className="relative">
               <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
               <select
                 value={categoryFilter}
                 onChange={(e) => setCategoryFilter(e.target.value)}
                 className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 appearance-none"
               >
                 <option value="all">All Categories</option>
                 <option value="cost_optimization">Cost Optimization</option>
                 <option value="security_hardening">Security Hardening</option>
                 <option value="compliance">Compliance</option>
                 <option value="performance">Performance</option>
               </select>
             </div>
           </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onApply={handleApplyClick}
                isApplying={applyingTemplateId === template.id}
                onEdit={handleEditClick}
                onDelete={handleDeleteClick}
              />
            ))}
        </div>
        
        {filteredTemplates.length === 0 && (
            <div className="text-center py-12 text-gray-500">No templates found.</div>
        )}
      </div>

      {/* Apply Modal */}
      {showApplyModal && templateToApply && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-2">Apply {templateToApply.name}</h3>
            <p className="text-sm text-gray-500 mb-4">Select the subscription where you want to apply this template.</p>
            
            {subscriptions.length === 0 ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-sm text-yellow-800">
                    No subscriptions found. You need to connect an Azure subscription before applying templates.
                </div>
            ) : (
                <select
                    value={selectedSubscription}
                    onChange={(e) => setSelectedSubscription(e.target.value)}
                    className="w-full mb-6 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                    {subscriptions.map(sub => (
                        <option key={sub.id} value={sub.id}>
                            {sub.subscriptionName || sub.subscriptionId}
                        </option>
                    ))}
                </select>
            )}

            <div className="flex gap-3">
              <button 
                onClick={() => setShowApplyModal(false)} 
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={handleApplyConfirm}
                disabled={subscriptions.length === 0}
                className={`flex-1 px-4 py-2 rounded-lg font-medium text-white transition-colors
                    ${subscriptions.length === 0 
                        ? 'bg-purple-300 cursor-not-allowed' 
                        : 'bg-purple-600 hover:bg-purple-700 shadow-sm'
                    }
                `}
              >
                {applyingTemplateId === templateToApply.id ? 'Applying...' : 'Apply Template'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showManageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6">
             <h3 className="text-lg font-semibold mb-4">{editingTemplate ? 'Edit Template' : 'Create Template'}</h3>
             <div className="space-y-4">
                 <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                     <input 
                        type="text" 
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                        value={templateForm.name}
                        onChange={e => setTemplateForm({...templateForm, name: e.target.value})}
                     />
                 </div>
                 <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                     <textarea 
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                        value={templateForm.description}
                        onChange={e => setTemplateForm({...templateForm, description: e.target.value})}
                     />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                            className="w-full px-3 py-2 border rounded-lg"
                            value={templateForm.category}
                            onChange={e => setTemplateForm({...templateForm, category: e.target.value})}
                        >
                            <option value="cost_optimization">Cost Optimization</option>
                            <option value="security_hardening">Security</option>
                            <option value="compliance">Compliance</option>
                            <option value="performance">Performance</option>
                        </select>
                    </div>
                    <div className="flex items-center pt-6">
                        <label className="flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="mr-2"
                                checked={templateForm.isPublic}
                                onChange={e => setTemplateForm({...templateForm, isPublic: e.target.checked})}
                            />
                            <span className="text-sm text-gray-700">Make Public</span>
                        </label>
                    </div>
                 </div>
                 <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Configuration (JSON)</label>
                     <textarea 
                        className="w-full px-3 py-2 border rounded-lg font-mono text-xs focus:ring-2 focus:ring-purple-500 h-32"
                        value={templateForm.config}
                        onChange={e => setTemplateForm({...templateForm, config: e.target.value})}
                     />
                 </div>
             </div>
             <div className="flex gap-3 mt-6">
              <button onClick={() => setShowManageModal(false)} className="flex-1 px-4 py-2 border rounded-lg">Cancel</button>
              <button 
                onClick={handleSaveTemplate} 
                disabled={isSaving}
                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg disabled:opacity-50"
              >
                  {isSaving ? 'Saving...' : 'Save Template'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
