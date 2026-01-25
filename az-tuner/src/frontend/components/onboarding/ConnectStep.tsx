'use client';

import React, { useState } from 'react';
import { useOnboarding } from './OnboardingContext';
import { useSession } from 'next-auth/react';
import { toast } from 'react-hot-toast';
import { AlertCircle, HelpCircle, Server } from 'lucide-react';

export default function ConnectStep() {
  const { completeStep } = useOnboarding();
  const { data: session } = useSession();
  
  const [formData, setFormData] = useState({
    subscriptionId: '',
    tenantId: '',
    clientId: '',
    clientSecret: '',
    subscriptionName: '',
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to connect subscription');
      }

      toast.success('Subscription connected successfully!');
      completeStep('connect');
    } catch (error: any) {
      console.error('Connection error:', error);
      toast.error(error.message || 'Failed to connect. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-blue-100 rounded-full mb-4">
          <Server size={32} className="text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect Azure Subscription</h2>
        <p className="text-gray-600">
          We need a Service Principal to scan your resources. 
          <br />Don't worry, we only need <strong>Reader</strong> access.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Helper Banner */}
        <div className="bg-blue-50 p-4 border-b border-blue-100 flex gap-3">
          <AlertCircle className="text-blue-600 flex-shrink-0" size={20} />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">Create a Service Principal</p>
            <p>Run the following command in Azure Cloud Shell to generate credentials:</p>
            <code className="block mt-2 bg-blue-100 p-2 rounded text-blue-900 font-mono text-xs overflow-x-auto">
              az ad sp create-for-rbac --name "CloudKeeperTuner" --role Reader --scopes /subscriptions/YOUR_SUB_ID
            </code>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subscription Name
            </label>
            <input
              type="text"
              name="subscriptionName"
              required
              placeholder="e.g. Production Environment"
              value={formData.subscriptionName}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subscription ID
              </label>
              <input
                type="text"
                name="subscriptionId"
                required
                placeholder="00000000-0000-..."
                value={formData.subscriptionId}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tenant ID
              </label>
              <input
                type="text"
                name="tenantId"
                required
                placeholder="00000000-0000-..."
                value={formData.tenantId}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-mono text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Client (App) ID
              </label>
              <input
                type="text"
                name="clientId"
                required
                placeholder="00000000-0000-..."
                value={formData.clientId}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Client Secret
              </label>
              <input
                type="password"
                name="clientSecret"
                required
                placeholder="••••••••••••••••"
                value={formData.clientSecret}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-mono text-sm"
              />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              onClick={() => completeStep('connect')} // Allow skipping for demo/testing if user already has it
            >
              Skip (I have one)
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`
                flex-1 px-6 py-2 rounded-lg font-medium text-white transition-all shadow-md
                ${loading 
                  ? 'bg-purple-400 cursor-wait' 
                  : 'bg-purple-600 hover:bg-purple-700 hover:shadow-lg'
                }
              `}
            >
              {loading ? 'Verifying & Connecting...' : 'Connect Subscription'}
            </button>
          </div>
        </form>
      </div>
      
      <div className="mt-8 text-center">
        <p className="text-sm text-gray-500">
          Need help? <a href="#" className="text-purple-600 hover:underline">Read the setup guide</a>
        </p>
      </div>
    </div>
  );
}
