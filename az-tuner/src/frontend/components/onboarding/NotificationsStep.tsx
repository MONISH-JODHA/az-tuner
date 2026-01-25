'use client';

import React, { useState } from 'react';
import { useOnboarding } from './OnboardingContext';
import { Bell, Mail, MessageSquare } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function NotificationsStep() {
  const { notificationSettings, updateNotificationSettings, completeStep } = useOnboarding();
  const [isSaving, setIsSaving] = useState(false);

  const toggle = (type: 'email' | 'slack') => {
    updateNotificationSettings({
      ...notificationSettings,
      [type]: !notificationSettings[type]
    });
  };

  const handleFinish = async () => {
    setIsSaving(true);
    // Simulate API call to save preferences
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Call the test API to verify settings if enabled
    if (notificationSettings.email || notificationSettings.slack) {
      try {
        // Just for demo, we won't block on this
        fetch('/api/notifications/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: notificationSettings.email ? 'email' : 'slack' }),
        }).catch(e => console.error(e));
      } catch (e) {}
    }

    toast.success('Onboarding complete!');
    completeStep('notifications');
    setIsSaving(false);
  };

  return (
    <div className="max-w-2xl mx-auto text-center">
      <div className="mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-yellow-100 rounded-full mb-4">
          <Bell size={32} className="text-yellow-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Stay Updated</h2>
        <p className="text-gray-600">
          Get notified when we find critical issues or new savings opportunities.
        </p>
      </div>

      <div className="space-y-4 mb-8">
        {/* Email Toggle */}
        <div 
          onClick={() => toggle('email')}
          className={`
            flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all
            ${notificationSettings.email ? 'border-purple-500 bg-purple-50' : 'border-gray-200 bg-white hover:border-gray-300'}
          `}
        >
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-lg ${notificationSettings.email ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-500'}`}>
              <Mail size={24} />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-900">Email Notifications</h3>
              <p className="text-sm text-gray-500">Daily summaries and critical alerts</p>
            </div>
          </div>
          <div className={`
             w-12 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out relative
             ${notificationSettings.email ? 'bg-purple-600' : 'bg-gray-300'}
          `}>
            <div className={`
              w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-200
              ${notificationSettings.email ? 'translate-x-6' : 'translate-x-0'}
            `} />
          </div>
        </div>

        {/* Slack Toggle */}
        <div 
          onClick={() => toggle('slack')}
          className={`
            flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all
            ${notificationSettings.slack ? 'border-purple-500 bg-purple-50' : 'border-gray-200 bg-white hover:border-gray-300'}
          `}
        >
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-lg ${notificationSettings.slack ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-500'}`}>
              <MessageSquare size={24} />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-900">Slack Notifications</h3>
              <p className="text-sm text-gray-500">Real-time alerts in your team channel</p>
            </div>
          </div>
          <div className={`
             w-12 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out relative
             ${notificationSettings.slack ? 'bg-purple-600' : 'bg-gray-300'}
          `}>
            <div className={`
              w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-200
              ${notificationSettings.slack ? 'translate-x-6' : 'translate-x-0'}
            `} />
          </div>
        </div>
      </div>

      <button
        onClick={handleFinish}
        disabled={isSaving}
        className={`
          px-8 py-3 rounded-lg font-bold text-lg text-white shadow-lg transition-all transform
          ${isSaving ? 'bg-purple-400 cursor-wait' : 'bg-purple-600 hover:bg-purple-700 hover:-translate-y-1 hover:shadow-xl'}
        `}
      >
        {isSaving ? 'Setting up...' : 'Finish Setup'}
      </button>
    </div>
  );
}
