'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/app/components/Navbar';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Building, Plus, Users, ArrowRight, Settings } from 'lucide-react';
import toast from 'react-hot-toast';

interface Organization {
  id: string;
  name: string;
  slug: string;
  role: string;
  joinedAt: string;
}

export default function OrganizationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Create Form State
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
        router.push('/api/auth/signin');
    } else if (status === 'authenticated') {
        fetchOrgs();
    }
  }, [status, router]);

  const fetchOrgs = async () => {
    try {
        const res = await fetch('/api/organizations');
        const data = await res.json();
        setOrganizations(data.organizations || []);
    } catch (e) {
        toast.error('Failed to load organizations');
    } finally {
        setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newSlug) return;

    setCreating(true);
    try {
        const res = await fetch('/api/organizations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newName, slug: newSlug })
        });
        const data = await res.json();
        
        if (res.ok) {
            toast.success('Organization created!');
            setShowCreateModal(false);
            setNewName('');
            setNewSlug('');
            fetchOrgs(); // Refresh list
        } else {
            toast.error(data.error || 'Failed to create');
        }
    } catch (e) {
        toast.error('Error creating organization');
    } finally {
        setCreating(false);
    }
  };

  // Auto-generate slug from name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setNewName(val);
      setNewSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
  };

  if (loading || status === 'loading') return <div className="p-8 text-center">Loading Organizations...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                    <Building className="text-blue-600" size={32} />
                    Organizations
                </h1>
                <p className="text-slate-600 mt-1">Manage your team environments and tenants</p>
            </div>
            <button 
                onClick={() => setShowCreateModal(true)}
                className="btn-premium flex items-center gap-2"
            >
                <Plus size={20} />
                Create Organization
            </button>
        </div>

        {organizations.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-200">
                <Building size={48} className="mx-auto text-slate-300 mb-4" />
                <h3 className="text-xl font-semibold text-slate-700">No organizations yet</h3>
                <p className="text-slate-500 mt-2 mb-6">Create your first organization to collaborate with your team.</p>
                <button 
                    onClick={() => setShowCreateModal(true)}
                    className="text-blue-600 font-medium hover:underline"
                >
                    Create one now
                </button>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {organizations.map(org => (
                    <div key={org.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <span className="text-xl font-bold text-blue-600">{org.name.substring(0, 2).toUpperCase()}</span>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                org.role === 'owner' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'
                            }`}>
                                {org.role.toUpperCase()}
                            </span>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-1">{org.name}</h3>
                        <p className="text-sm text-slate-500 mb-4">/{org.slug}</p>
                        
                        <div className="border-t border-slate-100 pt-4 mt-4 flex justify-between items-center">
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                <Users size={16} />
                                <span>Members</span>
                            </div>
                            <button 
                                onClick={() => router.push(`/admin/organizations/${org.id}`)}
                                className="text-blue-600 hover:text-blue-800 font-semibold text-sm flex items-center gap-1"
                            >
                                Manage <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </main>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
                <h2 className="text-xl font-bold mb-4">Create Organization</h2>
                <form onSubmit={handleCreate}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Organization Name</label>
                        <input 
                            type="text" 
                            className="w-full border rounded-lg px-3 py-2"
                            value={newName}
                            onChange={handleNameChange}
                            placeholder="Acme Corp"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-slate-700 mb-1">URL Slug</label>
                        <div className="flex items-center">
                            <span className="bg-slate-100 border border-r-0 rounded-l-lg px-3 py-2 text-slate-500 text-sm">app.com/</span>
                            <input 
                                type="text" 
                                className="w-full border rounded-r-lg px-3 py-2 font-mono text-sm"
                                value={newSlug}
                                onChange={e => setNewSlug(e.target.value)}
                                placeholder="acme-corp"
                                required
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3">
                        <button 
                            type="button"
                            onClick={() => setShowCreateModal(false)}
                            className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            disabled={creating}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                        >
                            {creating ? 'Creating...' : 'Create Organization'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}
