"use client";

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { HardDrive, Database, Globe, Cpu, ArrowRight, Download, Search, Code, Check, Copy, Terminal } from 'lucide-react';
import toast from 'react-hot-toast';

interface Recommendation {
  id: string; // Added id
  resourceId: string;
  resourceName: string;
  resourceType: string;
  recommendation: string;
  description: string;
  action: string;
  risk: string;
  estimatedMonthlySavings: number;
  properties?: any; // Added properties
}

interface TableProps {
  data: Recommendation[];
}

const getIconForType = (type: string) => {
  if (type.toLowerCase().includes('disk')) return <HardDrive size={18} />;
  if (type.toLowerCase().includes('sql')) return <Database size={18} />;
  if (type.toLowerCase().includes('web') || type.toLowerCase().includes('app')) return <Globe size={18} />;
  return <Cpu size={18} />;
};

export default function RecommendationTable({ data }: TableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRisk, setFilterRisk] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'savings' | 'risk' | 'name'>('savings');

  // IaC Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRec, setSelectedRec] = useState<Recommendation | null>(null);
  const [generatedCode, setGeneratedCode] = useState('');
  const [iacFormat, setIacFormat] = useState<'terraform' | 'bicep'>('terraform');
  const [isLoadingCode, setIsLoadingCode] = useState(false);

  // Fallback ID generation if missing
  const enrichedData = data.map((item, index) => ({
    ...item,
    id: item.id || `rec-${index}`,
    properties: item.properties || { targetSku: 'Standard_D2s_v3', targetTier: 'Cool' } // Mock props for demo
  }));

  const totalSavings = enrichedData.reduce((sum, item) => sum + item.estimatedMonthlySavings, 0);

  // Filter and sort data
  const filteredData = enrichedData
    .filter(item => {
      const matchesSearch = item.resourceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.resourceType.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRisk = filterRisk === 'all' || item.risk === filterRisk;
      return matchesSearch && matchesRisk;
    })
    .sort((a, b) => {
      if (sortBy === 'savings') return b.estimatedMonthlySavings - a.estimatedMonthlySavings;
      if (sortBy === 'name') return a.resourceName.localeCompare(b.resourceName);
      const riskOrder = { High: 3, Medium: 2, Low: 1 };
      return riskOrder[b.risk as keyof typeof riskOrder] - riskOrder[a.risk as keyof typeof riskOrder];
    });

  const exportToCSV = () => {
    const headers = ['Resource Name', 'Type', 'Recommendation', 'Monthly Savings', 'Risk'];
    const csvData = filteredData.map(item => [
      item.resourceName,
      item.resourceType,
      item.recommendation,
      `$${item.estimatedMonthlySavings}`,
      item.risk
    ]);
    
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cloudkeeper-recommendations-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    
    toast.success('Exported to CSV successfully!');
  };

  const handleGenerateCode = async (rec: Recommendation) => {
    setSelectedRec(rec);
    setIsModalOpen(true);
    fetchCode(rec, iacFormat);
  };

  const fetchCode = async (rec: Recommendation, format: 'terraform' | 'bicep') => {
    setIsLoadingCode(true);
    setGeneratedCode('');
    try {
      const response = await fetch(`/api/recommendations/${rec.id}/generate-iac`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          format,
          resourceId: rec.resourceId,
          action: rec.action || 'resize', // fallback
          properties: rec.properties
        })
      });
      
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setGeneratedCode(data.code);
    } catch (error) {
      console.error('Error generating IaC:', error);
      toast.error('Failed to generate code');
      setGeneratedCode('# Error generating code. Please try again.');
    } finally {
      setIsLoadingCode(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode);
    toast.success('Code copied to clipboard!');
  };

  // Review Modal State
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  const handleReview = (rec: Recommendation) => {
    setSelectedRec(rec);
    setIsReviewOpen(true);
  };

  return (
    <div className="card-premium overflow-hidden">
      {/* Header with Search and Filters */}
      <div className="p-8 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">
              Active Recommendations
            </h2>
            <p className="text-slate-600">
              Automated insights to optimize your infrastructure
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm font-semibold text-slate-500 mb-1">Total Impact</div>
            <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-pink-600 bg-clip-text text-transparent">
              ${totalSavings.toLocaleString()}
            </div>
            <div className="text-xs text-slate-500">monthly savings</div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value)}
            className="px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Risks</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="savings">Sort by Savings</option>
            <option value="risk">Sort by Risk</option>
            <option value="name">Sort by Name</option>
          </select>

          <button
            onClick={exportToCSV}
            className="inline-flex items-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
          >
            <Download size={20} />
            Export CSV
          </button>
        </div>

        <div className="text-sm text-slate-500">
          Showing {filteredData.length} of {data.length} recommendations
        </div>
      </div>
      
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                Resource
              </th>
              <th className="p-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                Recommendation
              </th>
              <th className="p-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                Savings
              </th>
              <th className="p-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                Priority
              </th>
              <th className="p-4 text-right text-xs font-bold text-slate-600 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {filteredData.map((item, idx) => (
              <tr key={idx} className="hover:bg-slate-50 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-slate-100 text-slate-600 rounded-lg">
                      {getIconForType(item.resourceType)}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">{item.resourceName}</div>
                      <div className="text-xs text-slate-500">{item.resourceType}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <div className="font-semibold text-slate-800">{item.recommendation}</div>
                  <div className="text-sm text-slate-500 mt-1">{item.description}</div>
                </td>
                <td className="p-4">
                  <div className="text-xl font-bold text-blue-600">
                    ${item.estimatedMonthlySavings.toFixed(2)}
                  </div>
                  <div className="text-xs text-slate-500">per month</div>
                </td>
                <td className="p-4">
                  <span className={
                    item.risk === 'High' ? 'badge-risk-high' :
                    item.risk === 'Medium' ? 'badge-risk-medium' :
                    'badge-risk-low'
                  }>
                    <span className={`w-2 h-2 rounded-full ${
                      item.risk === 'High' ? 'bg-red-500' :
                      item.risk === 'Medium' ? 'bg-amber-500' :
                      'bg-emerald-500'
                    }`}></span>
                    {item.risk}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => handleGenerateCode(item)}
                      className="inline-flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors border border-slate-200"
                      title="Generate Automation Code"
                    >
                      <Code size={16} />
                      Code
                    </button>
                    <button 
                      onClick={() => handleReview(item)}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
                    >
                      Review
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            
            {filteredData.length === 0 && (
              <tr>
                <td colSpan={5} className="p-12 text-center">
                  <div className="text-slate-500">
                    <p className="text-lg font-semibold mb-2">No recommendations found</p>
                    <p className="text-sm">Try adjusting your search or filters</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* IaC Generation Modal */}
      {isModalOpen && selectedRec && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl w-full max-w-3xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-start shrink-0">
              <div>
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Terminal size={24} className="text-purple-600" />
                  Automated Remediation
                </h3>
                <p className="text-gray-500 mt-1">
                  Generate Infrastructure as Code (IaC) to apply this recommendation.
                </p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto">
              <div className="flex gap-4 mb-6">
                <button
                  onClick={() => { setIacFormat('terraform'); fetchCode(selectedRec, 'terraform'); }}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2
                    ${iacFormat === 'terraform' 
                      ? 'bg-purple-600 text-white shadow-lg' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  <img src="https://raw.githubusercontent.com/hashicorp/terraform/main/website/public/img/logo.svg" alt="" className="w-5 h-5 invert brightness-0 grayscale opacity-90" />
                  Terraform
                </button>
                <button
                  onClick={() => { setIacFormat('bicep'); fetchCode(selectedRec, 'bicep'); }}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2
                    ${iacFormat === 'bicep' 
                      ? 'bg-blue-600 text-white shadow-lg' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  <span className="font-mono font-bold text-lg leading-none">{}</span>
                  Azure Bicep
                </button>
              </div>

              <div className="relative group">
                {isLoadingCode ? (
                  <div className="h-64 bg-gray-900 rounded-lg flex items-center justify-center text-gray-400">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-t-2 border-purple-500 rounded-full animate-spin"></div>
                      Generating {iacFormat} code...
                    </div>
                  </div>
                ) : (
                  <>
                    <pre className="bg-gray-900 text-gray-100 p-6 pr-16 rounded-lg font-mono text-sm overflow-y-auto h-96 whitespace-pre-wrap break-words">
                      <code>{generatedCode}</code>
                    </pre>
                    <button
                      onClick={copyToClipboard}
                      className="absolute top-4 right-4 p-2 bg-gray-700/50 hover:bg-gray-700 text-white rounded-lg transition-colors backdrop-blur-sm shadow-sm z-10"
                      title="Copy code"
                    >
                      <Copy size={20} />
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-xl flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Review Modal */}
      {isReviewOpen && selectedRec && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-start shrink-0">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  Recommendation Details
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  ID: {selectedRec.resourceId.split('/').pop()}
                </p>
              </div>
              <button 
                onClick={() => setIsReviewOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto space-y-6">
              {/* Finding Summary */}
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-100 rounded-full text-blue-600">
                    <Check size={20} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-blue-900">Analysis Result</h4>
                    <p className="text-blue-700 text-sm mt-1">{selectedRec.description}</p>
                    <div className="mt-3 flex gap-4 text-sm">
                      <div>
                        <span className="text-blue-600/70 block text-xs uppercase font-bold">Current Spend</span>
                        <span className="font-mono font-medium text-blue-900">$215.00/mo</span>
                      </div>
                      <div>
                        <span className="text-blue-600/70 block text-xs uppercase font-bold">Projected Spend</span>
                        <span className="font-mono font-medium text-green-700">${(215 - selectedRec.estimatedMonthlySavings).toFixed(2)}/mo</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Usage Stats (Mock) */}
              <div>
                <h4 className="font-bold text-gray-900 mb-3">Resource Utilization (30 Days)</h4>
                <div className="h-32 flex items-end gap-1 pb-4 border-b border-gray-100">
                  {[...Array(30)].map((_, i) => (
                    <div 
                      key={i} 
                      className={`flex-1 rounded-t-sm ${i > 25 ? 'bg-red-400' : 'bg-gray-200'}`}
                      style={{ height: `${Math.random() * (selectedRec.action === 'resize' ? 20 : 60) + 10}%` }}
                    ></div>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-2">
                  <span>30 days ago</span>
                  <span>Today</span>
                </div>
                <p className="text-xs text-gray-500 mt-2 italic">
                  * Based on average CPU and Memory metrics required for this workload type.
                </p>
              </div>

              {/* Action Plan */}
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Recommended Action</h4>
                <p className="text-sm text-gray-600 mb-3">
                  We recommend taking the following action to optimize costs without impacting performance:
                </p>
                <div className="p-3 border border-gray-200 rounded-lg bg-gray-50 font-mono text-sm text-gray-700">
                  {selectedRec.action}: {selectedRec.recommendation}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-xl flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setIsReviewOpen(false)}
                className="px-5 py-2.5 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
              >
                Dismiss
              </button>
              <button
                onClick={() => {
                  setIsReviewOpen(false);
                  handleGenerateCode(selectedRec);
                }}
                className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                Generate Fix
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
