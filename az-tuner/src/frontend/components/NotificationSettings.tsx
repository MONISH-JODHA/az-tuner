import React, { useState } from 'react';
import { Bell, Mail, MessageSquare, Webhook, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NotificationSettings() {
  const [settings, setSettings] = useState({
    emailEnabled: true,
    slackEnabled: false,
    teamsEnabled: false,
    webhookEnabled: false,
    budgetAlerts: true,
    weeklyReports: true,
    criticalOnly: false,
  });

  const [webhookUrl, setWebhookUrl] = useState('');
  const [slackWebhook, setSlackWebhook] = useState('');

  const handleToggle = (key: string) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
    toast.success('Settings updated');
  };

  const handleTestNotification = async () => {
    try {
      // Test email if enabled
      if (settings.emailEnabled) {
        const response = await fetch('/api/notifications/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'email' }),
        });
        const data = await response.json();
        if (data.success) {
          toast.success(data.message);
        } else {
          toast.error(data.message);
        }
      }

      // Test Slack if enabled  
       if (settings.slackEnabled) {
        const response = await fetch('/api/notifications/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'slack' }),
        });
        const data = await response.json();
        if (data.success) {
          toast.success(data.message);
        } else {
          toast.error(data.message);
        }
      }

      if (!settings.emailEnabled && !settings.slackEnabled) {
        toast.error('Please enable at least one notification channel');
      }
    } catch (error) {
      toast.error('Failed to send test notification');
    }
  };

  return (
    <div className="card-premium p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-2">Notification Settings</h3>
          <p className="text-slate-600">Configure how you receive updates and alerts</p>
        </div>
        <button
          onClick={handleTestNotification}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors"
        >
          Send Test
        </button>
      </div>

      <div className="space-y-6">
        {/* Email Notifications */}
        <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
          <div className="p-3 bg-white rounded-lg">
            <Mail className="text-blue-600" size={24} />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-slate-900">Email Notifications</h4>
              <button
                onClick={() => handleToggle('emailEnabled')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.emailEnabled ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.emailEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <p className="text-sm text-slate-600">Receive optimization reports and critical alerts via email</p>
          </div>
        </div>

        {/* Slack Integration */}
        <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
          <div className="p-3 bg-white rounded-lg">
            <MessageSquare className="text-green-600" size={24} />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-slate-900">Slack Integration</h4>
              <button
                onClick={() => handleToggle('slackEnabled')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.slackEnabled ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.slackEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <p className="text-sm text-slate-600 mb-3">Post recommendations to your Slack workspace</p>
            {settings.slackEnabled && (
              <input
                type="text"
                placeholder="https://hooks.slack.com/services/..."
                value={slackWebhook}
                onChange={(e) => setSlackWebhook(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            )}
          </div>
        </div>

        {/* Alert Preferences */}
        <div className="border-t border-slate-200 pt-6">
          <h4 className="font-bold text-slate-900 mb-4">Alert Preferences</h4>
          
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.budgetAlerts}
                onChange={() => handleToggle('budgetAlerts')}
                className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-slate-700">Budget threshold alerts</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.weeklyReports}
                onChange={() => handleToggle('weeklyReports')}
                className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-slate-700">Weekly summary reports</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.criticalOnly}
                onChange={() => handleToggle('criticalOnly')}
                className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-slate-700">Critical alerts only</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
