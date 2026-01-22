"use client";

import React, { useState } from 'react';
import { HardDrive, Database, Globe, Cpu, ArrowRight, Download, Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';

interface Recommendation {
  resourceId: string;
  resourceName: string;
  resourceType: string;
  recommendation: string;
  description: string;
  action: string;
  risk: string;
  estimatedMonthlySavings: number;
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

  const totalSavings = data.reduce((sum, item) => sum + item.estimatedMonthlySavings, 0);

  // Filter and sort data
  const filteredData = data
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
                  <button 
                    onClick={() => toast.success('Feature coming soon!')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
                  >
                    Review
                    <ArrowRight size={16} />
                  </button>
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
    </div>
  );
}
