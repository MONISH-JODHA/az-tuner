'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/app/components/Navbar';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import { Building, Users, CreditCard, Settings, Plus, UserPlus, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

interface Member {
  id: string;
  role: string;
  user: {
    id: string;
    name: string;
    email: string;
    image?: string;
  };
}

interface Organization {
  id: string;
  name: string;
  slug: string;
  subsriptions: any[];
}

export default function OrgDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const orgId = params?.id as string;
  
  const [org, setOrg] = useState<Organization | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [currentUserRole, setCurrentUserRole] = useState<string>('');
  const [loading, setLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState<'overview' | 'members' | 'settings'>('overview');
  
  // Invite State
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('viewer');
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    if (status === 'authenticated' && orgId) {
        fetchOrgDetails();
    }
  }, [status, orgId]);

  const fetchOrgDetails = async () => {
    try {
        const res = await fetch(`/api/organizations/${orgId}`);
        const data = await res.json();
        
        if (res.ok) {
            setOrg(data.organization);
            setMembers(data.organization.members || []);
            setCurrentUserRole(data.currentUserRole); // owner/admin
        } else {
            toast.error(data.error || 'Failed to load organization');
            router.push('/admin/organizations');
        }
    } catch (e) {
        toast.error('Error loading organization');
    } finally {
        setLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;

    setInviting(true);
    try {
        const res = await fetch(`/api/organizations/${params.id}/members`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: inviteEmail, role: inviteRole })
        });
        const data = await res.json();
        
        if (res.ok) {
            if (data.invited) {
                toast.success(`Invitation sent to ${inviteEmail}`);
            } else if (data.membership) {
                toast.success('Member added!');
                setMembers([...members, data.membership]);
            }
            setShowInviteModal(false);
            setInviteEmail('');
        } else {
            toast.error(data.error);
        }
    } catch (e) {
        toast.error('Failed to invite member');
    } finally {
        setInviting(false);
    }
  };

  const handleRemove = async (memberId: string) => {
      if (!confirm('Are you sure you want to remove this member?')) return;

      try {
          const res = await fetch(`/api/organizations/${orgId}/members`, {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ memberId })
          });
          const data = await res.json();
          
          if (res.ok) {
              toast.success('Member removed');
              setMembers(members.filter(m => m.id !== memberId));
          } else {
              toast.error(data.error || 'Failed to remove member');
          }
      } catch (e) {
          toast.error('Error removing member');
      }
  };

  const handleUpdateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!org) return;
    
    try {
        const res = await fetch(`/api/organizations/${orgId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: org.name })
        });
        
        if (res.ok) {
            toast.success('Organization updated');
        } else {
            toast.error('Failed to update');
        }
    } catch (e) {
        toast.error('Error updating organization');
    }
  };

  const handleDeleteOrg = async () => {
      const confirmName = prompt(`To delete this organization, type "${org?.name}" below:\n\nWARNING: This action cannot be undone.`);
      if (confirmName !== org?.name) {
          if (confirmName) toast.error('Name did not match');
          return;
      }

      try {
          const res = await fetch(`/api/organizations/${orgId}`, { method: 'DELETE' });
          if (res.ok) {
              toast.success('Organization deleted');
              router.push('/admin/organizations');
          } else {
              toast.error('Failed to delete');
          }
      } catch (e) {
          toast.error('Error deleting organization');
      }
  };

  if (loading) return <div className="p-8 text-center">Loading Dashboard...</div>;
  if (!org) return <div>Not Found</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 mb-8">
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-6">
                    <div className="w-20 h-20 bg-blue-600 rounded-xl flex items-center justify-center text-white text-3xl font-bold">
                        {org.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">{org.name}</h1>
                        <p className="text-slate-500 font-mono text-sm mt-1">/{org.slug}</p>
                        <div className="mt-3 flex gap-2">
                             <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold uppercase">
                                {members.length} Members
                             </span>
                             <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold uppercase">
                                Free Plan
                             </span>
                        </div>
                    </div>
                </div>
                {currentUserRole === 'owner' && (
                    <button 
                        onClick={() => setActiveTab('settings')}
                        className="px-4 py-2 text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-2"
                    >
                        <Settings size={18} /> Settings
                    </button>
                )}
            </div>
            
            {/* Tabs */}
            <div className="flex gap-6 mt-8 border-b border-slate-100">
                <button 
                    onClick={() => setActiveTab('overview')}
                    className={`pb-4 px-2 font-medium text-sm transition-colors border-b-2 ${activeTab === 'overview' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                >
                    Overview
                </button>
                <button 
                    onClick={() => setActiveTab('members')}
                    className={`pb-4 px-2 font-medium text-sm transition-colors border-b-2 ${activeTab === 'members' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                >
                    Members
                </button>
                <button 
                    onClick={() => setActiveTab('settings')}
                    className={`pb-4 px-2 font-medium text-sm transition-colors border-b-2 ${activeTab === 'settings' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                >
                    Settings
                </button>
            </div>
        </div>

        {/* Content */}
        {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-3 mb-2 text-slate-500">
                        <Users size={20} />
                        <span className="font-semibold text-sm">Total Members</span>
                    </div>
                    <div className="text-3xl font-bold text-slate-900">{members.length}</div>
                 </div>
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-3 mb-2 text-slate-500">
                        <CreditCard size={20} />
                        <span className="font-semibold text-sm">Linked Subscriptions</span>
                    </div>
                    <div className="text-3xl font-bold text-slate-900">0</div>
                    <p className="text-xs text-slate-400 mt-1">Connect Azure subscriptions</p>
                 </div>
            </div>
        )}

        {activeTab === 'members' && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-slate-900">Team Members</h3>
                    {(currentUserRole === 'owner' || currentUserRole === 'admin') && (
                        <button 
                            onClick={() => setShowInviteModal(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 flex items-center gap-2"
                        >
                            <UserPlus size={18} /> Invite Member
                        </button>
                    )}
                </div>
                <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                        <tr>
                            <th className="px-6 py-4">User</th>
                            <th className="px-6 py-4">Role</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {members.map(member => (
                            <tr key={member.id}>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-500 text-xs">
                                            {member.user.name ? member.user.name.substring(0, 1) : '@'}
                                        </div>
                                        <div>
                                            <div className="font-medium text-slate-900">{member.user.name || 'Unknown'}</div>
                                            <div className="text-xs text-slate-500">{member.user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${
                                        member.role === 'owner' ? 'bg-purple-100 text-purple-700' :
                                        member.role === 'admin' ? 'bg-blue-100 text-blue-700' :
                                        'bg-slate-100 text-slate-600'
                                    }`}>
                                        {member.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-green-600 text-xs font-bold flex items-center gap-1">
                                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div> Active
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    {/* Only show remove if current user is owner/admin AND not removing self (approx) */}
                                    {(currentUserRole === 'owner' || currentUserRole === 'admin') && (
                                        <button 
                                            onClick={() => handleRemove(member.id)}
                                            className="text-slate-400 hover:text-red-600 text-sm font-medium"
                                        >
                                            Remove
                                        </button>

        )}


                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}

        {activeTab === 'settings' && (
            <div className="max-w-2xl">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-4">General Settings</h3>
                    <form onSubmit={handleUpdateOrg}>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Organization Name</label>
                            <input 
                                type="text"
                                className="w-full border rounded-lg px-3 py-2"
                                value={org?.name || ''}
                                onChange={e => setOrg(prev => prev ? { ...prev, name: e.target.value } : null)}
                            />
                        </div>
                         <div className="mb-4">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Slug (ID)</label>
                            <input 
                                type="text"
                                className="w-full border rounded-lg px-3 py-2 bg-slate-50 text-slate-500"
                                value={org?.slug || ''}
                                disabled
                            />
                        </div>
                        <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800">
                            Save Changes
                        </button>
                    </form>
                </div>

                <div className="bg-red-50 rounded-xl border border-red-100 p-6">
                    <h3 className="text-lg font-bold text-red-900 mb-2">Danger Zone</h3>
                    <p className="text-red-700 text-sm mb-4">
                        Deleting this organization will remove all members, subscriptions, and data. This action cannot be undone.
                    </p>
                    <button 
                        onClick={handleDeleteOrg}
                        className="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 font-medium"
                    >
                        Delete Organization
                    </button>
                </div>
            </div>
        )}

      </main>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
                <h2 className="text-xl font-bold mb-4">Invite Team Member</h2>
                <form onSubmit={handleInvite}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                        <input 
                            type="email" 
                            className="w-full border rounded-lg px-3 py-2"
                            value={inviteEmail}
                            onChange={e => setInviteEmail(e.target.value)}
                            placeholder="colleague@company.com"
                            required
                        />
                        <p className="text-xs text-slate-500 mt-1">We'll send them an invitation email.</p>
                    </div>
                    <div className="mb-6">
                         <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                         <select 
                            className="w-full border rounded-lg px-3 py-2 bg-white"
                            value={inviteRole}
                            onChange={e => setInviteRole(e.target.value)}
                         >
                            <option value="viewer">Viewer</option>
                            <option value="member">Member</option>
                            <option value="admin">Admin</option>
                         </select>
                    </div>
                    <div className="flex justify-end gap-3">
                        <button 
                            type="button"
                            onClick={() => setShowInviteModal(false)}
                            className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            disabled={inviting}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                        >
                            {inviting ? 'Inviting...' : 'Send Invite'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}
