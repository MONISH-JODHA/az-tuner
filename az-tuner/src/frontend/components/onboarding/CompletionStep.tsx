'use client';

import React from 'react';
import { useOnboarding } from './OnboardingContext';
import { useRouter } from 'next/navigation';
import { CheckCircle, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CompletionStep() {
  const { resetOnboarding } = useOnboarding();
  const router = useRouter();

  React.useEffect(() => {
    // Trigger confetti on mount
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min;
    }

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      // since particles fall down, start a bit higher than random
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  const handleGoToDashboard = () => {
    resetOnboarding(); // Clear state
    router.push('/dashboard');
  };

  return (
    <div className="max-w-2xl mx-auto text-center pt-10">
      <div className="inline-flex items-center justify-center p-6 bg-green-100 rounded-full mb-8 animate-bounce">
        <CheckCircle size={64} className="text-green-600" />
      </div>
      
      <h2 className="text-4xl font-bold text-gray-900 mb-4">
        You're All Set!
      </h2>
      
      <p className="text-xl text-gray-600 mb-10">
        CloudKeeper Tuner is now configured and scanning your Azure environment.
        <br />
        Sit back and relax while we find savings for you.
      </p>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-10 max-w-lg mx-auto">
        <h3 className="font-semibold text-gray-800 mb-4">What's Next?</h3>
        <ul className="text-left space-y-3">
          <li className="flex items-center gap-3 text-gray-600">
            <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-sm font-bold">1</span>
            Initial scan will be complete in ~5 minutes
          </li>
          <li className="flex items-center gap-3 text-gray-600">
            <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-sm font-bold">2</span>
            Review recommendations on your dashboard
          </li>
          <li className="flex items-center gap-3 text-gray-600">
            <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-sm font-bold">3</span>
            Watch your savings grow!
          </li>
        </ul>
      </div>

      <button
        onClick={handleGoToDashboard}
        className="inline-flex items-center gap-2 px-8 py-3 bg-purple-600 text-white rounded-lg font-bold text-lg hover:bg-purple-700 transition-all hover:shadow-lg transform hover:-translate-y-0.5"
      >
        Go to Dashboard <ArrowRight size={20} />
      </button>
    </div>
  );
}
