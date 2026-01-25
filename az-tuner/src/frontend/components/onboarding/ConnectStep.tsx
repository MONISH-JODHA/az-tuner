'use client';

import React, { useState, useEffect } from 'react';
import { useOnboarding } from './OnboardingContext';
import { useSession } from 'next-auth/react';
import { toast } from 'react-hot-toast';
import { Server, CheckCircle, Smartphone } from 'lucide-react';
import ConnectAzureButton from '@/components/ConnectAzureButton';
import { useSearchParams, useRouter } from 'next/navigation';

export default function ConnectStep() {
  const { completeStep } = useOnboarding();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const connected = searchParams.get('connected');
  const error = searchParams.get('error');

  const [showManual, setShowManual] = useState(false);
  const [formData, setFormData] = useState({
    subscriptionId: '',
    tenantId: '',
    clientId: '',
    clientSecret: '',
    subscriptionName: '',
  });

  // Handle callback return
  useEffect(() => {
    if (connected === 'true') {
        toast.success('Azure Subscription successfully connected!');
        // Small delay to let user see success
        setTimeout(() => {
            completeStep('connect');
            // Cleanup URL
            router.replace('/onboarding');
        }, 1500);
    }
    if (error === 'oauth_failed') {
        toast.error('Failed to connect with Azure. Please try again.');
    }
  }, [connected, error, completeStep, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    toast.loading('Connecting...');
    try {
        const response = await fetch('/api/subscriptions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        const data = await response.json();
        if(!response.ok) throw new Error(data.error || 'Failed');
        toast.dismiss();
        toast.success('Connected successfully!');
        completeStep('connect');
    } catch(e: any) {
        toast.dismiss();
        toast.error(e.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto text-center">
      <div className="mb-8">
        <div className="inline-flex items-center justify-center p-4 bg-blue-100 rounded-full mb-6">
          <Server size={40} className="text-blue-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Connect Azure Subscription</h2>
        <p className="text-gray-600 text-lg max-w-lg mx-auto">
          Connect your Azure account to automatically scan for cost savings and security improvements.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 max-w-lg mx-auto">
         <div className="space-y-6">
             <div className="flex flex-col items-center gap-4">
                 <ConnectAzureButton />
                 <p className="text-sm text-gray-500">
                     Securely connects via Microsoft OAuth. <br/>We only request <strong>Reader</strong> access.
                 </p>
             </div>

             <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or connect manually</span>
                </div>
             </div>

             {!showManual ? (
                 <button
                    className="text-purple-600 font-medium hover:text-purple-700 text-sm"
                    onClick={() => setShowManual(true)}
                 >
                     Enter Credentials Manually
                 </button>
             ) : (
                 <form onSubmit={handleSubmit} className="text-left space-y-4 pt-2 animate-in fade-in slide-in-from-top-2">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Subscription Name</label>
                        <input name="subscriptionName" value={formData.subscriptionName} onChange={handleInputChange} required className="w-full px-3 py-2 border rounded-md text-sm" placeholder="e.g. My Production Sub"/>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                             <label className="block text-xs font-semibold text-gray-600 mb-1">Subscription ID</label>
                             <input name="subscriptionId" value={formData.subscriptionId} onChange={handleInputChange} required className="w-full px-3 py-2 border rounded-md text-sm font-mono"/>
                        </div>
                        <div>
                             <label className="block text-xs font-semibold text-gray-600 mb-1">Tenant ID</label>
                             <input name="tenantId" value={formData.tenantId} onChange={handleInputChange} required className="w-full px-3 py-2 border rounded-md text-sm font-mono"/>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                             <label className="block text-xs font-semibold text-gray-600 mb-1">Client ID</label>
                             <input name="clientId" value={formData.clientId} onChange={handleInputChange} required className="w-full px-3 py-2 border rounded-md text-sm font-mono"/>
                        </div>
                        <div>
                             <label className="block text-xs font-semibold text-gray-600 mb-1">Client Secret</label>
                             <input name="clientSecret" value={formData.clientSecret} onChange={handleInputChange} required type="password" className="w-full px-3 py-2 border rounded-md text-sm font-mono"/>
                        </div>
                    </div>
                    <div className="flex gap-2 pt-2">
                        <button type="button" onClick={() => setShowManual(false)} className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                        <button type="submit" className="flex-1 px-3 py-2 text-sm bg-purple-600 text-white rounded hover:bg-purple-700">Connect</button>
                    </div>
                 </form>
             )}
         </div>
      </div>
      
      <div className="mt-8 flex justify-center gap-2 text-sm text-gray-500">
          <CheckCircle size={16} className="text-green-500" /> No agents to install
          <span className="mx-2">•</span>
          <CheckCircle size={16} className="text-green-500" /> Read-only access
          <span className="mx-2">•</span>
          <CheckCircle size={16} className="text-green-500" /> SOC2 Compliant
      </div>
      
       <div className="mt-8">
            <button
              onClick={() => completeStep('connect')}
              className="text-gray-400 hover:text-gray-600 text-sm underline"
            >
              Skip for now (Demo Mode)
            </button>
       </div>
    </div>
  );
}
