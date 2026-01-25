'use client';

import React, { useState, useEffect } from 'react';
import { useOnboarding } from './OnboardingContext';
import { toast } from 'react-hot-toast';
import { Check, Info } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  isPremium: boolean;
}

export default function TemplatesStep() {
  const { selectedGoal, selectedTemplateIds, toggleTemplate, completeStep } = useOnboarding();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, [selectedGoal]);

  const fetchTemplates = async () => {
    try {
      // Map goals to categories for filtering
      const categoryMap: Record<string, string> = {
        'cost': 'cost_optimization',
        'security': 'security_hardening',
        'compliance': 'compliance',
        'performance': 'performance'
      };
      
      const category = selectedGoal ? categoryMap[selectedGoal] : '';
      const url = category ? `/api/templates?category=${category}` : '/api/templates';
      
      const response = await fetch(url);
      const data = await response.json();
      setTemplates(data.templates || []);
      
      // Auto-select top 2 recommended templates
      if (data.templates && data.templates.length > 0) {
        // Only if no selection has been made yet
        if (selectedTemplateIds.length === 0) {
          data.templates.slice(0, 2).forEach((t: Template) => toggleTemplate(t.id));
        }
      }
    } catch (error) {
      console.error('Error loading templates:', error);
      toast.error('Failed to load recommended templates');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = async () => {
    // In a real scenario, we would apply these templates here or queue them
    // For now, we'll just move to the next step
    completeStep('templates');
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Recommended Templates</h2>
        <p className="text-gray-600">
          Based on your goal to <span className="font-semibold text-purple-600">{selectedGoal ? selectedGoal.charAt(0).toUpperCase() + selectedGoal.slice(1) : 'optimize'}</span>, 
          we've selected these templates for you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {templates.map((template) => {
          const isSelected = selectedTemplateIds.includes(template.id);
          
          return (
            <div 
              key={template.id}
              onClick={() => toggleTemplate(template.id)}
              className={`
                relative p-5 rounded-xl border-2 cursor-pointer transition-all duration-200
                ${isSelected 
                  ? 'border-purple-500 bg-purple-50 shadow-md' 
                  : 'border-gray-200 bg-white hover:border-gray-300'
                }
              `}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white border border-gray-200 text-gray-600 uppercase tracking-wide">
                  {template.category.replace('_', ' ')}
                </span>
                {isSelected && (
                  <div className="h-6 w-6 bg-purple-600 rounded-full flex items-center justify-center text-white">
                    <Check size={14} />
                  </div>
                )}
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{template.name}</h3>
              <p className="text-sm text-gray-600 mb-4">{template.description}</p>
              
              <div className="flex flex-wrap gap-2">
                {template.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-center gap-4">
        <button
          onClick={() => completeStep('templates')}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
        >
          Skip for now
        </button>
        <button
          onClick={handleContinue}
          disabled={selectedTemplateIds.length === 0}
          className={`
            px-8 py-2 rounded-lg font-medium text-white transition-all shadow-md
            ${selectedTemplateIds.length > 0
              ? 'bg-purple-600 hover:bg-purple-700 hover:shadow-lg'
              : 'bg-gray-300 cursor-not-allowed'
            }
          `}
        >
          Apply {selectedTemplateIds.length} Templates
        </button>
      </div>
    </div>
  );
}
