'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/app/components/Navbar'; // Fix import path
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { Shield, Lock, AlertTriangle, CheckCircle, RefreshCw, ChevronDown, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

interface Finding {
  id: string;
  checkId: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Pass' | 'Fail';
  description: string;
  category: string;
  complianceFrameworks: string[];
  rationale?: string;
  impact?: string;
  remediationStep?: string;
}

interface SecurityMetrics {
  score: number;
  passingChecks: number;
  failingChecks: number;
  criticalFailures: number;
}

export default function SecurityPage() {
  const { data: session, status } = useSession();
  const [findings, setFindings] = useState<Finding[]>([]);
  const [metrics, setMetrics] = useState<SecurityMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');
  
  // Modal State
  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchData();
    }
  }, [status]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/security/scan');
      const data = await res.json();
      setFindings(data.findings);
      setMetrics(data.metrics);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch security data');
    } finally {
      setLoading(false);
    }
  };

  const handleScan = async () => {
    setScanning(true);
    toast.loading('Running deep security scan...', { id: 'scan' });
    try {
      await fetch('/api/security/scan', { method: 'POST' });
      await fetchData(); // Refresh data
      toast.success('Scan completed!', { id: 'scan' });
    } catch (e) {
      toast.error('Scan failed', { id: 'scan' });
    } finally {
      setScanning(false);
    }
  };

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Loading Security Center...</div>;
  }

  if (status === "unauthenticated") {
    redirect('/api/auth/signin'); // Using standard redirect for now as it's cleaner in render
  }

  // Only check data loading if authenticated
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading Security Data...</div>;
  }

  const filteredFindings = findings.filter(f => selectedSeverity === 'All' || f.severity === selectedSeverity);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Shield className="text-blue-600" size={32} />
              Security & Compliance
            </h1>
            <p className="mt-1 text-slate-600 ml-11">Monitor your security posture and compliance status</p>
          </div>
          <button 
            onClick={handleScan}
            disabled={scanning}
            className={`
              flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-white transition-all shadow-md
              ${scanning ? 'bg-blue-400 cursor-wait' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg'}
            `}
          >
            <RefreshCw size={20} className={scanning ? 'animate-spin' : ''} />
            {scanning ? 'Scanning...' : 'Run New Scan'}
          </button>
        </div>

        {/* Score Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-6">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="#f1f5f9" strokeWidth="8" fill="none" />
                <circle 
                  cx="48" cy="48" r="40" 
                  stroke={metrics?.score! > 80 ? '#22c55e' : metrics?.score! > 60 ? '#eab308' : '#ef4444'} 
                  strokeWidth="8" fill="none" 
                  strokeDasharray={`${(metrics?.score || 0) * 2.51} 251`}
                />
              </svg>
              <span className="absolute text-2xl font-bold text-slate-900">{metrics?.score}%</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Security Score</h3>
              <p className="text-sm text-slate-500">Based on CIS Benchmark v1.5</p>
              <div className="mt-2 flex gap-2">
                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded">CIS</span>
                <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-bold rounded">HIPAA</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-center">
             <div className="flex items-center gap-3 mb-2">
               <AlertTriangle className="text-red-500" size={24} />
               <h3 className="text-2xl font-bold text-slate-900">{metrics?.criticalFailures}</h3>
             </div>
             <p className="text-slate-600 font-medium">Critical Issues Found</p>
             <p className="text-sm text-slate-400">Immediate attention required</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-center">
             <div className="flex items-center gap-3 mb-2">
               <CheckCircle className="text-green-500" size={24} />
               <h3 className="text-2xl font-bold text-slate-900">{metrics?.passingChecks} / {findings.length}</h3>
             </div>
             <p className="text-slate-600 font-medium">Passing Checks</p>
             <p className="text-sm text-slate-400">Controls functioning correctly</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-t-xl border-b border-slate-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-slate-400" />
            <span className="font-semibold text-slate-700">Findings</span>
          </div>
          <div className="flex gap-2">
            {['All', 'Critical', 'High', 'Medium', 'Low'].map(sev => (
              <button
                key={sev}
                onClick={() => setSelectedSeverity(sev)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedSeverity === sev 
                    ? 'bg-slate-800 text-white' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        {/* Findings List */}
        <div className="bg-white rounded-b-xl shadow-sm border border-slate-100 border-t-0 overflow-hidden">
          {filteredFindings.length > 0 ? (
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">Status</th>
                  <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">Severity</th>
                  <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">Finding</th>
                  <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm">Category</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-600 text-sm">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFindings.map((finding) => (
                  <tr key={finding.id} className="hover:bg-slate-50">
                    <td className="py-4 px-6">
                      {finding.status === 'Pass' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700">
                          Pass
                        </span>
                      ) : (
                         <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">
                          Fail
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`font-medium ${
                        finding.severity === 'Critical' ? 'text-red-600' :
                        finding.severity === 'High' ? 'text-orange-600' :
                        'text-yellow-600'
                      }`}>
                        {finding.severity}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-slate-900 font-medium">{finding.description}</p>
                      <p className="text-xs text-slate-500 font-mono mt-1">{finding.checkId} • {finding.complianceFrameworks.join(', ')}</p>
                    </td>
                    <td className="py-4 px-6 text-slate-600 text-sm">
                      {finding.category}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button 
                        onClick={() => setSelectedFinding(finding)}
                        className="text-blue-600 hover:text-blue-800 font-medium text-sm hover:underline"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-12 text-center text-slate-500">
              No findings match your filter.
            </div>
          )}
        </div>
      </main>

      {/* Details Modal */}
      {selectedFinding && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center gap-3">
                         <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                             selectedFinding.status === 'Pass' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                         }`}>
                             <Shield size={16} />
                         </span>
                         Finding Details
                    </h2>
                    <button onClick={() => setSelectedFinding(null)} className="text-slate-400 hover:text-slate-600">
                        Close
                    </button>
                </div>
                <div className="p-6 overflow-y-auto">
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Finding</h3>
                            <p className="text-slate-900 font-medium text-lg">{selectedFinding.description}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg">
                             <div>
                                <h3 className="text-xs font-semibold text-slate-500">SEVERITY</h3>
                                <p className={`font-bold mt-1 ${
                                    selectedFinding.severity === 'Critical' ? 'text-red-600' :
                                    selectedFinding.severity === 'High' ? 'text-orange-600' : 'text-slate-900'
                                }`}>{selectedFinding.severity}</p>
                             </div>
                             <div>
                                <h3 className="text-xs font-semibold text-slate-500">CATEGORY</h3>
                                <p className="font-bold mt-1 text-slate-900">{selectedFinding.category}</p>
                             </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Rationale</h3>
                            <p className="text-slate-700 leading-relaxed bg-blue-50 p-4 rounded-lg border border-blue-100">
                                {selectedFinding.rationale || "No rationale provided."}
                            </p>
                        </div>
                        
                        <div>
                            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Impact</h3>
                            <p className="text-slate-700 leading-relaxed">
                                {selectedFinding.impact || "Impact assessment unavailable."}
                            </p>
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Remediation Step</h3>
                            <div className="bg-slate-900 text-slate-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                                {selectedFinding.remediationStep || "No remediation steps available."}
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-6 border-t border-slate-100 flex justify-end">
                    <button 
                        onClick={() => setSelectedFinding(null)}
                        className="px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
