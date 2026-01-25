'use client';

import React from 'react';
import Navbar from '@/app/components/Navbar';
import FinOpsDashboard from '@/components/FinOpsDashboard';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';

export default function FinOpsPage() {
  const { data: session, status } = useSession();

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
          <div className="flex gap-3">
             <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-medium transition-colors">
               Last 30 Days
             </button>
             <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors">
               Download Report
             </button>
          </div>
        </div>

        <FinOpsDashboard />
      </main>
    </div>
  );
}
