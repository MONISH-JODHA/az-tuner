import React from 'react';
import { Activity, RefreshCw, TrendingDown, TrendingUp, AlertTriangle, CheckCircle, Users } from 'lucide-react';

interface ActivityItem {
  id: string;
  type: 'scan' | 'optimization' | 'alert' | 'team';
  title: string;
  description: string;
  timestamp: string;
  icon: 'refresh' | 'down' | 'up' | 'alert' | 'check' | 'users';
  color: string;
}

export default function ActivityFeed() {
  const activities: ActivityItem[] = [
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
  ];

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

  return (
    <div className="card-premium p-6">
      <div className="flex items-center gap-2 mb-6">
        <Activity className="text-blue-600" size={24} />
        <h3 className="text-xl font-bold text-slate-900">Recent Activity</h3>
      </div>

      <div className="space-y-4">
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
            <div className="text-xs text-slate-500 flex-shrink-0">
              {activity.timestamp}
            </div>
          </div>
        ))}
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
