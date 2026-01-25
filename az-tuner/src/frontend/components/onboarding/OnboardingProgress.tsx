'use client';

import React from 'react';
import { useOnboarding, OnboardingStep } from './OnboardingContext';
import { Check, ChevronRight } from 'lucide-react';

const steps: { id: OnboardingStep; label: string }[] = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'connect', label: 'Connect Azure' },
  { id: 'templates', label: 'Select Templates' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'completion', label: 'Launch' },
];

export default function OnboardingProgress() {
  const { currentStep, completedSteps, goToStep } = useOnboarding();

  const currentStepIndex = steps.findIndex(s => s.id === currentStep);

  return (
    <div className="w-full py-4">
      {/* progress bar */}
      <div className="relative mb-8">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 rounded-full" />
        <div 
          className="absolute top-1/2 left-0 h-1 bg-purple-600 -translate-y-1/2 rounded-full transition-all duration-500 ease-in-out"
          style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
        />
        
        <div className="relative flex justify-between">
          {steps.map((step, index) => {
            const isCompleted = completedSteps.includes(step.id);
            const isCurrent = step.id === currentStep;
            const isFuture = !isCompleted && !isCurrent;

            return (
              <div key={step.id} className="flex flex-col items-center">
                <button
                  onClick={() => isCompleted ? goToStep(step.id) : null}
                  disabled={!isCompleted && !isCurrent}
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all duration-300 z-10
                    ${isCompleted 
                      ? 'bg-purple-600 border-purple-600 text-white cursor-pointer hover:bg-purple-700' 
                      : isCurrent
                        ? 'bg-white border-purple-600 text-purple-600 ring-4 ring-purple-100'
                        : 'bg-white border-gray-300 text-gray-400'
                    }
                  `}
                >
                  {isCompleted ? <Check size={16} /> : index + 1}
                </button>
                <span 
                  className={`
                    mt-2 text-xs font-medium transition-colors duration-300 absolute -bottom-6 w-32 text-center
                    ${isCurrent ? 'text-purple-700 font-bold' : isCompleted ? 'text-gray-900' : 'text-gray-400'}
                  `}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
