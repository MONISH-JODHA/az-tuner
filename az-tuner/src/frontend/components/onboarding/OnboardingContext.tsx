'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export type OnboardingStep = 'welcome' | 'connect' | 'templates' | 'notifications' | 'completion';

interface OnboardingState {
  currentStep: OnboardingStep;
  completedSteps: OnboardingStep[];
  selectedGoal: string | null;
  selectedTemplateIds: string[];
  connectionDetails: any | null; // Placeholder for connection data
  notificationSettings: {
    email: boolean;
    slack: boolean;
  };
}

interface OnboardingContextType extends OnboardingState {
  goToStep: (step: OnboardingStep) => void;
  completeStep: (step: OnboardingStep) => void;
  setGoal: (goal: string) => void;
  toggleTemplate: (templateId: string) => void;
  updateNotificationSettings: (settings: { email: boolean; slack: boolean }) => void;
  resetOnboarding: () => void;
  isStepCompleted: (step: OnboardingStep) => boolean;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

const STEPS_ORDER: OnboardingStep[] = ['welcome', 'connect', 'templates', 'notifications', 'completion'];

const STORAGE_KEY = 'az_tuner_onboarding_state';

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  
  // Initial state
  const [state, setState] = useState<OnboardingState>({
    currentStep: 'welcome',
    completedSteps: [],
    selectedGoal: null,
    selectedTemplateIds: [],
    connectionDetails: null,
    notificationSettings: { email: false, slack: false },
  });

  const [isLoaded, setIsLoaded] = useState(false);

  // Load state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setState((prev) => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error('Failed to parse onboarding state', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state, isLoaded]);

  const goToStep = (step: OnboardingStep) => {
    setState((prev) => ({ ...prev, currentStep: step }));
  };

  const completeStep = (step: OnboardingStep) => {
    setState((prev) => {
      const newCompleted = prev.completedSteps.includes(step) 
        ? prev.completedSteps 
        : [...prev.completedSteps, step];
      
      // Auto-advance logic
      const currentIndex = STEPS_ORDER.indexOf(step);
      let nextStep = prev.currentStep;
      
      if (currentIndex < STEPS_ORDER.length - 1) {
        nextStep = STEPS_ORDER[currentIndex + 1];
      }

      return {
        ...prev,
        completedSteps: newCompleted,
        currentStep: nextStep,
      };
    });
  };

  const setGoal = (goal: string) => {
    setState((prev) => ({ ...prev, selectedGoal: goal }));
  };

  const toggleTemplate = (templateId: string) => {
    setState((prev) => {
      const isSelected = prev.selectedTemplateIds.includes(templateId);
      const newSelected = isSelected
        ? prev.selectedTemplateIds.filter(id => id !== templateId)
        : [...prev.selectedTemplateIds, templateId];
      return { ...prev, selectedTemplateIds: newSelected };
    });
  };

  const updateNotificationSettings = (settings: { email: boolean; slack: boolean }) => {
    setState((prev) => ({ ...prev, notificationSettings: settings }));
  };

  const resetOnboarding = () => {
    const initialState: OnboardingState = {
      currentStep: 'welcome',
      completedSteps: [],
      selectedGoal: null,
      selectedTemplateIds: [],
      connectionDetails: null,
      notificationSettings: { email: false, slack: false },
    };
    setState(initialState);
    localStorage.removeItem(STORAGE_KEY);
  };

  const isStepCompleted = (step: OnboardingStep) => {
    return state.completedSteps.includes(step);
  };

  if (!isLoaded) {
    return null; // or a loading spinner
  }

  return (
    <OnboardingContext.Provider
      value={{
        ...state,
        goToStep,
        completeStep,
        setGoal,
        toggleTemplate,
        updateNotificationSettings,
        resetOnboarding,
        isStepCompleted,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}
