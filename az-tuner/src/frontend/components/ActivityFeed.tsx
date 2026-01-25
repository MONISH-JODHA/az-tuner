import React, { useEffect, useState } from 'react';
import { Activity, RefreshCw, TrendingDown, TrendingUp, AlertTriangle, CheckCircle, Users } from 'lucide-react';
import Link from 'next/link';
import { timeAgo } from '../lib/utils'; // Assuming util exists or I implement simple one

interface ActivityItem {
  id: string;
  type: 'scan' | 'optimization' | 'alert' | 'team' | 'system';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
  color: string;
}

export default function ActivityFeed() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/activity')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
            setActivities(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch activity:', err);
        setLoading(false);
      });
  }, []);

  const getIcon = (iconName: string, color: string) => {
    const iconClassName = `text-${color}-600`;
    const iconSize = 20;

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

  if (loading) {
      return (
        <div className="card-premium p-6">
            <div className="flex items-center gap-2 mb-6">
                <Activity className="text-blue-600" size={24} />
                <h3 className="text-xl font-bold text-slate-900">Recent Activity</h3>
            </div>
            <div className="animate-pulse space-y-4">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-16 bg-slate-100 rounded-lg"></div>
                ))}
            </div>
        </div>
      );
  }

  return (
    <div className="card-premium p-6">
      <div className="flex items-center gap-2 mb-6">
        <Activity className="text-blue-600" size={24} />
        <h3 className="text-xl font-bold text-slate-900">Recent Activity</h3>
      </div>

      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex items-start gap-4 p-4 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <div className={`p-2.5 bg-${activity.color}-50 rounded-lg flex-shrink-0`}>
              {getIcon(activity.icon, activity.color)}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-slate-900 mb-1">
                {activity.title}
              </h4>
              <p className="text-sm text-slate-600">{activity.description}</p>
            </div>
            <div className="text-xs text-slate-500 flex-shrink-0 whitespace-nowrap">
              {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
        {activities.length === 0 && (
            <p className="text-center text-slate-500 py-4">No recent activity.</p>
        )}
      </div>

      <button 
        onClick={() => window.location.href = '/activity'}
        className="w-full mt-4 py-2 text-sm font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
      >
        View All Activity
      </button>
    </div>
  );
}
