import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, RefreshCw, Shield } from 'lucide-react';

export default function ConnectionHealthMonitor() {
  const connectionStatus = {
    azure: {
      status: 'connected',
      lastSync: '2 minutes ago',
      permissions: 'read-only',
    },
    resourceGraph: {
      status: 'connected',
      lastQuery: '5 minutes ago',
    },
    azureMonitor: {
      status: 'warning',
      message: 'Rate limit approaching',
      lastQuery: '1 minute ago',
    },
    storage: {
      status: 'disconnected',
      message: 'Timer trigger requires storage',
    },
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'warning':
        return <AlertTriangle className="text-amber-600" size={20} />;
      case 'disconnected':
        return <XCircle className="text-red-600" size={20} />;
      default:
        return <RefreshCw className="text-slate-400" size={20} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'border-green-200 bg-green-50';
      case 'warning':
        return 'border-amber-200 bg-amber-50';
      case 'disconnected':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-slate-200 bg-slate-50';
    }
  };

  return (
    <div className="card-premium p-6">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="text-blue-600" size={24} />
        <h3 className="text-xl font-bold text-slate-900">Connection Health</h3>
      </div>

      <div className="space-y-3">
        <div className={`p-4 rounded-lg border-2 ${getStatusColor(connectionStatus.azure.status)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {getStatusIcon(connectionStatus.azure.status)}
              <span className="font-bold text-slate-900">Azure API</span>
            </div>
            <span className="px-2 py-1 bg-white rounded text-xs font-semibold text-green-700">
              {connectionStatus.azure.status.toUpperCase()}
            </span>
          </div>
          <div className="text-sm text-slate-600">
            Last sync: {connectionStatus.azure.lastSync} • {connectionStatus.azure.permissions}
          </div>
        </div>

        <div className={`p-4 rounded-lg border-2 ${getStatusColor(connectionStatus.resourceGraph.status)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {getStatusIcon(connectionStatus.resourceGraph.status)}
              <span className="font-bold text-slate-900">Resource Graph</span>
            </div>
            <span className="px-2 py-1 bg-white rounded text-xs font-semibold text-green-700">
              CONNECTED
            </span>
          </div>
          <div className="text-sm text-slate-600">
            Last query: {connectionStatus.resourceGraph.lastQuery}
          </div>
        </div>

        <div className={`p-4 rounded-lg border-2 ${getStatusColor(connectionStatus.azureMonitor.status)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {getStatusIcon(connectionStatus.azureMonitor.status)}
              <span className="font-bold text-slate-900">Azure Monitor</span>
            </div>
            <span className="px-2 py-1 bg-white rounded text-xs font-semibold text-amber-700">
              WARNING
            </span>
          </div>
          <div className="text-sm text-amber-700 font-semibold mb-1">
            {connectionStatus.azureMonitor.message}
          </div>
          <div className="text-sm text-slate-600">
            Last query: {connectionStatus.azureMonitor.lastQuery}
          </div>
        </div>

        <div className={`p-4 rounded-lg border-2 ${getStatusColor(connectionStatus.storage.status)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {getStatusIcon(connectionStatus.storage.status)}
              <span className="font-bold text-slate-900">Azure Storage</span>
            </div>
            <span className="px-2 py-1 bg-white rounded text-xs font-semibold text-red-700">
              DISCONNECTED
            </span>
          </div>
          <div className="text-sm text-red-700 font-semibold mb-2">
            {connectionStatus.storage.message}
          </div>
          <button className="text-xs font-semibold text-blue-600 hover:text-blue-700">
            Configure Storage →
          </button>
        </div>
      </div>

      <button className="w-full mt-4 py-2 text-sm font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors flex items-center justify-center gap-2">
        <RefreshCw size={16} />
        Recheck Connections
      </button>
    </div>
  );
}
