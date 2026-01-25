"use client";

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Terminal, Copy, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

interface IaCModalProps {
  isOpen: boolean;
  onClose: () => void;
  recommendation: {
    id?: string;
    resourceId?: string;
    action?: string;
    properties?: any;
    [key: string]: any;
  } | null;
}

export default function IaCModal({ isOpen, onClose, recommendation }: IaCModalProps) {
  const [iacFormat, setIacFormat] = useState<'terraform' | 'bicep'>('terraform');
  const [generatedCode, setGeneratedCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && recommendation) {
      fetchCode(recommendation, iacFormat);
    }
  }, [isOpen, recommendation]);

  // Re-fetch when format changes
  useEffect(() => {
    if (isOpen && recommendation) {
      fetchCode(recommendation, iacFormat);
    }
  }, [iacFormat]);

  const fetchCode = async (rec: any, format: 'terraform' | 'bicep') => {
    setIsLoading(true);
    setGeneratedCode('');
    try {
      // Use the actual API or fall back to mock generator client-side if API fails (or for quick wins)
      // Since QuickWins might not have real IDs, we'll try API first, then fallback?
      // Actually, let's use the API route I verified earlier: /api/recommendations/${rec.id}/generate-iac
      // But QuickWins don't have IDs like 'rec-1'.
      
      // If no ID, use a generic endpoint or client-side logic? 
      // The API route takes BODY params. 
      // Let's use a generic endpoint if rec.id is missing?
      // Or just client side generation for now since logic is simple.
      
      const response = await fetch(`/api/recommendations/${rec.id || 'generic'}/generate-iac`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          format,
          resourceId: rec.resourceId || '/subscriptions/demo/resourceGroups/demo-rg/providers/Microsoft.Compute/virtualMachines/demo-vm',
          action: rec.action || 'resize',
          properties: rec.properties || {}
        })
      });
      
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setGeneratedCode(data.code);

    } catch (error) {
      console.error('Error generating IaC:', error);
      // Fallback mock if API fails
      setGeneratedCode(`# Simulation: Error generating code via API.\n# Using fallback...\n\nresource "azurerm_resource" "example" {\n  name = "example"\n}`);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode);
    toast.success('Code copied to clipboard!');
  };

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl w-full max-w-3xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-gray-100 flex justify-between items-start shrink-0">
          <div>
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Terminal size={24} className="text-purple-600" />
              Automated Remediation
            </h3>
            <p className="text-gray-500 mt-1">
              Generate Infrastructure as Code (IaC) to apply this fix.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setIacFormat('terraform')}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2
                ${iacFormat === 'terraform' 
                  ? 'bg-purple-600 text-white shadow-lg' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              <img src="https://raw.githubusercontent.com/hashicorp/terraform/main/website/public/img/logo.svg" alt="" className="w-5 h-5 invert brightness-0 grayscale opacity-90" />
              Terraform
            </button>
            <button
              onClick={() => setIacFormat('bicep')}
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
            {isLoading ? (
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
            onClick={onClose}
            className="px-5 py-2.5 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
