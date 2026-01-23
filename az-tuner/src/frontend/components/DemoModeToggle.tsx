import React, { useState } from 'react';
import { Toggle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DemoModeToggle() {
  const [isDemoMode, setIsDemoMode] = useState(true);

  const handleToggle = () => {
    const newMode = !isDemoMode;
    setIsDemoMode(newMode);
    
    if (newMode) {
      toast.success('Demo mode enabled - showing sample data');
    } else {
      toast('Live mode - connecting to Azure...', { icon: '🔄' });
    }
  };

  return (
    <div className="inline-flex items-center gap-3 px-4 py-2 bg-white border-2 border-slate-200 rounded-lg shadow-sm">
      <span className="text-sm font-semibold text-slate-700">
        {isDemoMode ? '📊 Demo Mode' : '🔴 Live Data'}
      </span>
      <button
        onClick={handleToggle}
        className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${
          isDemoMode ? 'bg-blue-600' : 'bg-green-600'
        }`}
        aria-label="Toggle demo mode"
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
            isDemoMode ? 'translate-x-1' : 'translate-x-8'
          }`}
        />
      </button>
    </div>
  );
}
