import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle, Play} from 'lucide-react';

export default function OnboardingPage() {
  const steps = [
    {
      title: 'Welcome to CloudKeeper Tuner',
      description: 'Reduce your Azure costs by up to 60% with AI-powered recommendations',
    },
    {
      title: 'Connect Your Azure Account',
      description: 'Securely link your subscription with read-only access',
    },
    {
      title: 'Run Your First Scan',
      description: 'Discover optimization opportunities across your infrastructure',
    },
    {
      title: 'Review Recommendations',
      description: 'Get actionable insights to reduce costs and improve performance',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-8">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full font-semibold text-sm mb-6">
            <Play size={16} />
            Getting Started
          </div>
          <h1 className="text-5xl font-extrabold text-slate-900 mb-4">
            Welcome to CloudKeeper Tuner
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Let's get you set up in minutes and start saving on your cloud costs
          </p>
        </div>

        <div className="card-premium p-8 mb-8">
          <div className="space-y-6">
            {steps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-900 mb-1">{step.title}</h3>
                  <p className="text-slate-600">{step.description}</p>
                </div>
                {idx < steps.length - 1 && (
                  <CheckCircle className="text-slate-300 flex-shrink-0" size={24} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          <Link
            href="/dashboard"
            className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-3"
          >
            Start Setup
            <ArrowRight size={24} />
          </Link>
          <button className="px-8 py-4 text-lg font-semibold text-slate-700 bg-white border-2 border-slate-200 rounded-full hover:border-slate-300 transition-colors">
            Watch Demo
          </button>
        </div>

        <div className="text-center mt-8 text-sm text-slate-500">
          <p>✓ No credit card required • ✓ 14-day free trial • ✓ Cancel anytime</p>
        </div>
      </div>
    </div>
  );
}
