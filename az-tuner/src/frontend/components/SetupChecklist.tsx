'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, Circle, ArrowRight, Sparkles, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

export default function SetupChecklist() {
  // Load from localStorage on mount
  const [items, setItems] = useState<ChecklistItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('setupChecklistItems');
      if (saved) {
        return JSON.parse(saved);
      }
    }
    return [
      {
        id: 'connect-azure',
        title: 'Connect Azure Account',
        description: 'Link your Azure subscription to start analyzing',
        completed: false,
      },
      {
        id: 'first-scan',
        title: 'Run First Scan',
        description: 'Discover your cloud resources and get recommendations',
        completed: false,
      },
      {
        id: 'set-budget',
        title: 'Configure Budget',
        description: 'Set monthly budget to track spending',
        completed: false,
      },
      {
        id: 'enable-alerts',
        title: 'Enable Notifications',
        description: 'Get alerted about optimization opportunities',
        completed: false,
      },
      {
        id: 'invite-team',
        title: 'Invite Team Members',
        description: 'Collaborate with your team on optimization',
        completed: false,
      },
    ];
  });

  const [isDismissed, setIsDismissed] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('setupChecklistDismissed') === 'true';
    }
    return false;
  });

  // Save to localStorage whenever items change
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('setupChecklistItems', JSON.stringify(items));
    }
  }, [items]);

  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;
  const progressPercent = (completedCount / totalCount) * 100;

  const handleToggle = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
    toast.success('Progress saved!');
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem('setupChecklistDismissed', 'true');
    }
    toast.success('Checklist hidden. Refresh to show again.');
  };

  if (isDismissed) {
    return null;
  }

  return (
    <div className="card-premium p-8 relative">
      {/* Close Button */}
      <button
        onClick={handleDismiss}
        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        title="Hide checklist"
      >
        <X size={20} />
      </button>

      <div className="flex items-start justify-between mb-6 pr-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-2xl font-bold text-slate-900">Getting Started</h3>
            {completedCount === totalCount && (
              <Sparkles className="text-yellow-500" size={24} />
            )}
          </div>
          <p className="text-slate-600">
            Complete these steps to unlock full optimization potential
          </p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-blue-600">
            {completedCount}/{totalCount}
          </div>
          <div className="text-sm text-slate-500">Tasks Complete</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-slate-600">Setup Progress</span>
          <span className="text-sm font-bold text-blue-600">
            {progressPercent.toFixed(0)}%
          </span>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Checklist */}
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex items-start gap-4 p-4 rounded-lg border-2 transition-all ${
              item.completed
                ? 'bg-green-50 border-green-200'
                : 'bg-white border-slate-200 hover:border-blue-300'
            }`}
          >
            <button
              onClick={() => handleToggle(item.id)}
              className="flex-shrink-0 mt-0.5"
            >
              {item.completed ? (
                <CheckCircle className="text-green-600" size={24} />
              ) : (
                <Circle className="text-slate-400" size={24} />
              )}
            </button>
            <div className="flex-1">
              <h4
                className={`font-bold mb-1 ${
                  item.completed ? 'text-green-900 line-through' : 'text-slate-900'
                }`}
              >
                {item.title}
              </h4>
              <p className="text-sm text-slate-600">{item.description}</p>
            </div>
            {!item.completed && (
              <button
                onClick={() => handleToggle(item.id)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors flex items-center gap-2"
              >
                Start
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Completion Message */}
      {completedCount === totalCount && (
        <div className="mt-6 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg text-center">
          <div className="text-4xl mb-2">🎉</div>
          <h4 className="text-xl font-bold text-green-900 mb-2">All Set!</h4>
          <p className="text-green-700 mb-4">
            You've completed the setup. Start optimizing your cloud now!
          </p>
          <button
            onClick={handleDismiss}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
          >
            Dismiss Checklist
          </button>
        </div>
      )}
    </div>
  );
}
