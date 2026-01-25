'use client';

import React from 'react';
import { OnboardingProvider, useOnboarding } from '@/components/onboarding/OnboardingContext';
import OnboardingProgress from '@/components/onboarding/OnboardingProgress';
import WelcomeStep from '@/components/onboarding/WelcomeStep';
import ConnectStep from '@/components/onboarding/ConnectStep';
import TemplatesStep from '@/components/onboarding/TemplatesStep';
import NotificationsStep from '@/components/onboarding/NotificationsStep';
import CompletionStep from '@/components/onboarding/CompletionStep';

function OnboardingWizardContent() {
  const { currentStep } = useOnboarding();

  const renderStep = () => {
    switch (currentStep) {
      case 'welcome':
        return <WelcomeStep />;
      case 'connect':
        return <ConnectStep />;
      case 'templates':
        return <TemplatesStep />;
      case 'notifications':
        return <NotificationsStep />;
      case 'completion':
        return <CompletionStep />;
      default:
        return <WelcomeStep />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-8 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-blue-600">CloudKeeper</span>
            <span className="px-2 py-0.5 bg-pink-500 text-white text-[10px] font-bold rounded uppercase">
              Tuner
            </span>
          </div>
          <div className="text-sm text-gray-500 font-medium">
            Setup Wizard
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-w-5xl mx-auto w-full px-4 py-8">
        <OnboardingProgress />
        
        <div className="mt-8 flex-1">
          {renderStep()}
        </div>
      </main>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <OnboardingProvider>
      <OnboardingWizardContent />
    </OnboardingProvider>
  );
}
