'use client';

import React from 'react';
import { useOnboarding } from './OnboardingContext';
import { Rocket, Target, Shield, Zap, DollarSign } from 'lucide-react';

const goals = [
  {
    id: 'cost',
    title: 'Reduce Costs',
    description: 'Find idle resources and optimize spending.',
    icon: DollarSign,
    color: 'text-green-600',
    bg: 'bg-green-50',
    border: 'border-green-200'
  },
  {
    id: 'security',
    title: 'Improve Security',
    description: 'Harden infrastructure and fix vulnerabilities.',
    icon: Shield,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200'
  },
  {
    id: 'performance',
    title: 'Boost Performance',
    description: 'Optimize databases and compute resources.',
    icon: Zap,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    border: 'border-orange-200'
  },
  {
    id: 'compliance',
    title: 'Ensure Compliance',
    description: 'Meet regulatory standards (CIS, HIPAA, etc.).',
    icon: Target,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    border: 'border-purple-200'
  }
];

export default function WelcomeStep() {
  const { selectedGoal, setGoal, completeStep } = useOnboarding();

  return (
    <div className="max-w-3xl mx-auto text-center">
      <div className="mb-8">
        <div className="inline-flex items-center justify-center p-4 bg-purple-100 rounded-full mb-6">
          <Rocket size={48} className="text-purple-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Welcome to CloudKeeper Tuner!
        </h2>
        <p className="text-xl text-gray-600 mb-8">
          Let's get your Azure environment optimized in just a few minutes.
          <br />
          What is your primary goal today?
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        {goals.map((goal) => {
          const isSelected = selectedGoal === goal.id;
          const Icon = goal.icon;
          
          return (
            <button
              key={goal.id}
              onClick={() => setGoal(goal.id)}
              className={`
                relative p-6 rounded-xl border-2 text-left transition-all duration-200 hover:shadow-md
                ${isSelected 
                  ? `${goal.border} ${goal.bg} ring-2 ring-purple-500 ring-offset-2` 
                  : 'border-gray-200 hover:border-gray-300 bg-white'
                }
              `}
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg bg-white shadow-sm ${goal.color}`}>
                  <Icon size={24} />
                </div>
                <div>
                  <h3 className={`font-semibold text-lg mb-1 ${isSelected ? 'text-gray-900' : 'text-gray-700'}`}>
                    {goal.title}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {goal.description}
                  </p>
                </div>
              </div>
              
              {isSelected && (
                <div className="absolute top-4 right-4 text-purple-600">
                  <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs">
                    ✓
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <button
        onClick={() => completeStep('welcome')}
        disabled={!selectedGoal}
        className={`
          px-8 py-3 rounded-lg font-semibold text-lg transition-all
          ${selectedGoal 
            ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5' 
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }
        `}
      >
        Continue to Connection
      </button>

      <button
        onClick={() => {
          localStorage.setItem('onboarding_skipped', 'true');
          window.location.href = '/dashboard';
        }}
        className="block w-full mt-4 text-gray-500 hover:text-gray-700 text-sm font-medium"
      >
        Skip setup and go to Dashboard
      </button>
    </div>
  );
}
