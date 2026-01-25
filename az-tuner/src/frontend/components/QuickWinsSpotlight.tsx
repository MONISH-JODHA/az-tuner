import React, { useState } from 'react';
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

export default function QuickWinsSpotlight() {
  const [selectedWin, setSelectedWin] = useState<QuickWin | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const quickWins: QuickWin[] = [
    {
      title: 'Delete Unattached Disks',
      description: '3 managed disks not attached to any VM',
      impact: 'high',
      effort: 'easy',
      savings: 45,
      timeToImplement: '5 min',
      resourceId: '/subscriptions/demo/resourceGroups/rg-data/providers/Microsoft.Compute/disks/unused-disk-01',
      action: 'delete_disk',
    },
    {
      title: 'Shutdown Dev VMs',
      description: '2 VMs running 24/7 in development',
      impact: 'high',
      effort: 'easy',
      savings: 210,
      timeToImplement: '2 min',
      resourceId: '/subscriptions/demo/resourceGroups/rg-dev/providers/Microsoft.Compute/virtualMachines/dev-vm-01',
      action: 'resize', // or shutdown if generator supported it, defaulting to resize for demo
      properties: { targetSku: 'Basic_A0' }
    },
    {
      title: 'Right-size SQL Database',
      description: 'Downgrade from Premium to Standard tier',
      impact: 'medium',
      effort: 'moderate',
      savings: 85,
      timeToImplement: '15 min',
      resourceId: '/subscriptions/demo/resourceGroups/rg-sql/providers/Microsoft.Sql/servers/sql-prod',
      action: 'resize',
      properties: { targetSku: 'Standard_S2' }
    },
  ];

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
    toast.promise(
      fetch('/api/notifications/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'batch' }),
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
            ${totalQuickSavings}/mo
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
                  ${win.savings}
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
                Implement all 3 quick wins
              </h4>
              <p className="text-yellow-700 text-sm">
                Save ${totalQuickSavings}/month in under 30 minutes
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
