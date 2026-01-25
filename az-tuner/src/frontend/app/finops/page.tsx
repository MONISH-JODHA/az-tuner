'use client';

import React from 'react';
import Navbar from '@/app/components/Navbar';
import FinOpsDashboard from '@/components/FinOpsDashboard';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';

export default function FinOpsPage() {
  const { data: session, status } = useSession();
  const [dateRange, setDateRange] = React.useState<{ start?: Date; end?: Date; label: string }>({
    label: 'Last 30 Days',
    start: new Date(new Date().setDate(new Date().getDate() - 30)),
    end: new Date()
  });

  const [dateType, setDateType] = React.useState('30d'); // 30d, 7d, 1d, custom

  const handleDateChange = (type: string) => {
    setDateType(type);
    const end = new Date();
    let start = new Date();
    let label = '';

    if (type === '30d') {
        start.setDate(end.getDate() - 30);
        label = 'Last 30 Days';
    } else if (type === '7d') {
        start.setDate(end.getDate() - 7);
        label = 'Last 7 Days';
    } else if (type === '1d') {
        start.setDate(end.getDate() - 1);
        label = 'Last 24 Hours';
    } else {
        label = 'Custom';
        // start will be set via inputs
    }
    
    if (type !== 'custom') {
        setDateRange({ start, end, label });
    } else {
        setDateRange({ start: undefined, end: undefined, label: 'Custom' });
    }
  };

  const handleDownload = () => {
    const params = new URLSearchParams();
    if (dateRange.start) params.append('from', dateRange.start.toISOString());
    if (dateRange.end) params.append('to', dateRange.end.toISOString());
    window.location.href = `/api/finops/report?${params.toString()}`;
  };

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (status === "unauthenticated") {
    redirect('/auth/signin');
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">FinOps Overview</h1>
            <p className="mt-1 text-slate-600">Track your cloud financial health and optimization KPIs</p>
          </div>
          <div className="flex gap-3 items-center">
             <div className="relative">
                 <select 
                    className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-medium transition-colors appearance-none pr-8 cursor-pointer"
                    value={dateType}
                    onChange={(e) => handleDateChange(e.target.value)}
                 >
                    <option value="30d">Last 30 Days</option>
                    <option value="7d">Last 7 Days</option>
                    <option value="1d">Last 24 Hours</option>
                    <option value="custom">Custom Date</option>
                 </select>
             </div>
             
             {dateType === 'custom' && (
                 <div className="flex gap-2 bg-white border border-slate-200 rounded-lg p-1">
                     <input 
                        type="date" 
                        className="text-sm border-none focus:ring-0 text-slate-600"
                        onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value ? new Date(e.target.value) : undefined }))}
                     />
                     <span className="text-slate-400 self-center">-</span>
                     <input 
                        type="date" 
                        className="text-sm border-none focus:ring-0 text-slate-600"
                        onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value ? new Date(e.target.value) : undefined }))}
                     />
                 </div>
             )}

             <button 
                onClick={handleDownload}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors flex items-center gap-2"
             >
               Download Report
             </button>
          </div>
        </div>

        <FinOpsDashboard startDate={dateRange.start} endDate={dateRange.end} />
      </main>
    </div>
  );
}
