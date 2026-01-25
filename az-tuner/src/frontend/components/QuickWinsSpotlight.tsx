import React, { useState, useMemo } from 'react';
import { Zap, ArrowRight, Clock, Check } from 'lucide-react';
import IaCModal from './IaCModal';
import toast from 'react-hot-toast';

interface QuickWin {
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  effort: 'easy' | 'moderate' | 'complex';
  savings: number;
  timeToImplement: string;
  resourceId?: string;
  action?: string;
  properties?: any;
}

interface QuickWinsSpotlightProps {
    recommendations?: any[];
}

export default function QuickWinsSpotlight({ recommendations = [] }: QuickWinsSpotlightProps) {
  const [selectedWin, setSelectedWin] = useState<QuickWin | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Derive Quick Wins from Real Recommendations
  const quickWins = useMemo(() => {
    if (!recommendations || recommendations.length === 0) return [];

    // Strategies to identify "Quick Wins":
    // 1. Unattached Disks (Easy, Delete)
    // 2. Stopped/Deallocated VMs (Easy, Resize/Delete)
    // 3. High Savings ( > $100)
    
    return recommendations
      .map(rec => {
        let effort: 'easy' | 'moderate' | 'complex' = 'moderate';
        let time = '15 min';

        if (rec.recommendation.toLowerCase().includes('delete') || rec.action?.toLowerCase() === 'delete') {
            effort = 'easy';
            time = '5 min';
        } else if (rec.recommendation.toLowerCase().includes('shutdown')) {
            effort = 'easy';
            time = '2 min';
        }
        
        return {
            title: rec.recommendation,
            description: rec.description,
            impact: rec.risk.toLowerCase(), // 'high' | 'medium' | 'low'
            effort: effort,
            savings: rec.estimatedMonthlySavings,
            timeToImplement: time,
            resourceId: rec.resourceId,
            action: rec.action, // ensure backend provides this or infer
            properties: rec.properties || {}
        } as QuickWin;
      })
      .filter(w => w.effort === 'easy' || w.savings > 50) // Filter for easy or high value
      .sort((a, b) => b.savings - a.savings) // Sort by savings desc
      .slice(0, 3); // Top 3
  }, [recommendations]);

  const totalQuickSavings = quickWins.reduce((sum, win) => sum + win.savings, 0);

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-amber-600 bg-amber-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  const getEffortIcon = (effort: string) => {
    switch (effort) {
      case 'easy': return '🟢';
      case 'moderate': return '🟡';
      default: return '🔴';
    }
  };

  const handleApplyNow = (win: QuickWin) => {
    setSelectedWin(win);
    setIsModalOpen(true);
  };

  const handleApplyAll = async () => {
    if (quickWins.length === 0) {
        toast('No quick wins to apply today!', { icon: '🎉' });
        return;
    }
    toast.promise(
      fetch('/api/notifications/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'batch', items: quickWins }), // passing real items (if API supported) -- API currently mocks internal list, I should update API too later to accept items
      }).then(async (res) => {
        const data = await res.json();
        if (!data.success) throw new Error(data.message);
        return data;
      }),
      {
        loading: 'Generating batch remediation plan...',
        success: 'Batch plan sent to email!',
        error: 'Failed to send email',
      }
    );
  };

  if (quickWins.length === 0) {
      return (
        <div className="card-premium p-8 h-full flex flex-col items-center justify-center text-center">
            <div className="p-4 bg-green-50 rounded-full mb-4">
                <Check className="text-green-600" size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">All Optimized!</h3>
            <p className="text-slate-600 mt-2">No quick wins found. Your infrastructure looks clean.</p>
        </div>
      );
  }

  return (
    <div className="card-premium p-8 h-full flex flex-col">
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Zap className="text-yellow-500" size={28} />
            <h3 className="text-2xl font-bold text-slate-900">Quick Wins</h3>
          </div>
          <p className="text-slate-600">
            High-impact, low-effort optimizations you can do right now
          </p>
        </div>
        <div className="text-right">
          <div className="text-sm font-semibold text-slate-500 mb-1">Quick Savings</div>
          <div className="text-3xl font-bold text-green-600">
            ${totalQuickSavings.toFixed(0)}/mo
          </div>
        </div>
      </div>

      <div className="space-y-4 flex-1">
        {quickWins.map((win, idx) => (
          <div
            key={idx}
            className="group bg-gradient-to-r from-slate-50 to-white border-2 border-slate-200 hover:border-blue-300 rounded-xl p-6 transition-all hover:shadow-lg"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{getEffortIcon(win.effort)}</span>
                  <h4 className="text-xl font-bold text-slate-900">{win.title}</h4>
                </div>
                <p className="text-slate-600">{win.description}</p>
              </div>
              <div className="text-right ml-4">
                <div className="text-2xl font-bold text-green-600 mb-1">
                  ${win.savings.toFixed(0)}
                </div>
                <div className="text-xs text-slate-500">per month</div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${getImpactColor(win.impact)}`}>
                  {win.impact.toUpperCase()} IMPACT
                </span>
                <div className="flex items-center gap-1 text-sm text-slate-600">
                  <Clock size={16} />
                  <span>{win.timeToImplement}</span>
                </div>
              </div>
              <button 
                onClick={() => handleApplyNow(win)}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all group-hover:translate-x-1"
              >
                Apply Now
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Banner */}
      <div className="mt-6 p-6 bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-200 rounded-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap className="text-yellow-600" size={32} />
            <div>
              <h4 className="font-bold text-yellow-900 text-lg">
                Implement all {quickWins.length} quick wins
              </h4>
              <p className="text-yellow-700 text-sm">
                Save ${totalQuickSavings.toFixed(0)}/month in under 30 minutes
              </p>
            </div>
          </div>
          <button 
            onClick={handleApplyAll}
            className="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-bold rounded-lg transition-colors shadow-sm hover:shadow-md"
          >
            Apply All
          </button>
        </div>
      </div>

      <IaCModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        recommendation={selectedWin} 
      />
    </div>
  );
}
