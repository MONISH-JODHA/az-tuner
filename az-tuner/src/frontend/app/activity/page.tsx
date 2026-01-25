"use client";

import React from 'react';
import Navbar from '../components/Navbar';
import { Activity, RefreshCw, TrendingDown, TrendingUp, AlertTriangle, CheckCircle, Users, Search, Filter } from 'lucide-react';

export default function ActivityPage() {
  const activities = [
    {
      id: '1',
      type: 'scan',
      title: 'Resource Scan Completed',
      description: 'Found 12 new recommendations',
      timestamp: '2 minutes ago',
      icon: 'refresh',
      color: 'blue',
    },
    {
      id: '2',
      type: 'optimization',
      title: 'Cost Reduced',
      description: 'Deleted unattached disk saved $15/mo',
      timestamp: '1 hour ago',
      icon: 'down',
      color: 'green',
    },
    {
      id: '3',
      type: 'alert',
      title: 'Budget Alert',
      description: 'You\'ve reached 85% of monthly budget',
      timestamp: '3 hours ago',
      icon: 'alert',
      color: 'amber',
    },
    {
      id: '4',
      type: 'team',
      title: 'Team Member Added',
      description: 'Sarah joined your workspace',
      timestamp: '5 hours ago',
      icon: 'users',
      color: 'purple',
    },
    {
      id: '5',
      type: 'optimization',
      title: 'VM Rightsized',
      description: 'vm-prod-01 downsized, saving $120/mo',
      timestamp: '1 day ago',
      icon: 'check',
      color: 'green',
    },
    {
      id: '6',
      type: 'alert',
      title: 'Policy Violation',
      description: 'Storage account has public access enabled',
      timestamp: '1 day ago',
      icon: 'alert',
      color: 'red',
    },
     {
      id: '7',
      type: 'optimization',
      title: 'Reserved Instance Purchased',
      description: 'Purchased 1-year RI for SQL',
      timestamp: '2 days ago',
      icon: 'down',
      color: 'green',
    },
  ];

  const getIcon = (iconName: string, color: string) => {
    const iconClassName = `text-${color}-600`;
    const iconSize = 24;

    switch (iconName) {
      case 'refresh': return <RefreshCw className={iconClassName} size={iconSize} />;
      case 'down': return <TrendingDown className={iconClassName} size={iconSize} />;
      case 'up': return <TrendingUp className={iconClassName} size={iconSize} />;
      case 'alert': return <AlertTriangle className={iconClassName} size={iconSize} />;
      case 'check': return <CheckCircle className={iconClassName} size={iconSize} />;
      case 'users': return <Users className={iconClassName} size={iconSize} />;
      default: return <Activity className={iconClassName} size={iconSize} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
             <h1 className="text-3xl font-bold text-slate-900 mb-2">Activity Log</h1>
             <p className="text-slate-600">Track all events, optimizations, and alerts in your workspace</p>
          </div>
          <div className="flex gap-4">
             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search activity..." 
                  className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
             </div>
             <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50">
                <Filter size={18} />
                Filter
             </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="divide-y divide-slate-100">
                {activities.map((activity) => (
                    <div key={activity.id} className="p-6 hover:bg-slate-50 transition-colors flex items-start gap-4">
                        <div className={`p-3 bg-${activity.color}-50 rounded-lg`}>
                            {getIcon(activity.icon, activity.color)}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-900 text-lg">{activity.title}</h3>
                            <p className="text-slate-600 mt-1">{activity.description}</p>
                            <div className="flex gap-3 mt-3">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${activity.color}-100 text-${activity.color}-800 capitalize`}>
                                   {activity.type}
                                </span>
                            </div>
                        </div>
                        <div className="text-sm text-slate-500 font-medium">
                            {activity.timestamp}
                        </div>
                    </div>
                ))}
             </div>
             <div className="p-4 bg-slate-50 border-t border-slate-200 text-center text-sm text-slate-500">
                End of history
             </div>
        </div>
      </main>
    </div>
  );
}
