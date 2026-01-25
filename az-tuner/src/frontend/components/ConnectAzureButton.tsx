'use client';

import React from 'react';
import { Cloud, Zap } from 'lucide-react';

export default function ConnectAzureButton() {
  const handleConnect = () => {
    // Redirect to our backend connect endpoint
    // We add ?mock=true to simulate the flow without real keys for now (as discussed)
    window.location.href = '/api/auth/azure/connect?mock=true';
  };

  return (
    <button
      onClick={handleConnect}
      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-semibold"
    >
      <div className="p-1 bg-white rounded-full">
         <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" alt="Microsoft" className="w-4 h-4" />
      </div>
      Connect with Azure
    </button>
  );
}
