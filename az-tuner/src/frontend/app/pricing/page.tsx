import React from 'react';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import { Check, ArrowRight, Star } from 'lucide-react';

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Navbar />

      <section className="max-w-7xl mx-auto px-8 py-20">
        {/* Header */}
        <div className="text-center max-w-4xl mx-auto mb-20">
          <h1 className="text-6xl font-extrabold text-slate-900 mb-6">
            Simple,{' '}
            <span className="bg-gradient-to-r from-blue-600 to-pink-600 bg-clip-text text-transparent">
              Transparent Pricing
            </span>
          </h1>
          <p className="text-xl text-slate-600 leading-relaxed">
            Choose the plan that fits your organization. All plans include our core optimization features.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Starter */}
          <div className="card-premium p-8">
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Starter</h3>
              <p className="text-slate-600">Perfect for small teams</p>
            </div>
            <div className="mb-8">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-slate-900">$299</span>
                <span className="text-slate-600">/month</span>
              </div>
              <p className="text-sm text-slate-500 mt-2">Billed annually or $349/month</p>
            </div>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Up to 50 resources</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Basic cost analysis</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Weekly reports</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Email support</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">1 user seat</span>
              </li>
            </ul>
            <Link href="/dashboard" className="block text-center px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold rounded-lg transition-colors">
              Start Free Trial
            </Link>
          </div>

          {/* Professional - Featured */}
          <div className="card-premium p-8 border-2 border-blue-500 relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-blue-500 text-white text-sm font-bold rounded-full">
              Most Popular
            </div>
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Professional</h3>
              <p className="text-slate-600">For growing businesses</p>
            </div>
            <div className="mb-8">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-blue-600">$799</span>
                <span className="text-slate-600">/month</span>
              </div>
              <p className="text-sm text-slate-500 mt-2">Billed annually or $899/month</p>
            </div>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Up to 500 resources</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Advanced AI recommendations</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Daily reports & alerts</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Priority support</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Up to 5 user seats</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Custom dashboards</span>
              </li>
            </ul>
            <Link href="/dashboard" className="btn-primary w-full block text-center">
              Start Free Trial
            </Link>
          </div>

          {/* Enterprise */}
          <div className="card-premium p-8">
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Enterprise</h3>
              <p className="text-slate-600">For large organizations</p>
            </div>
            <div className="mb-8">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-slate-900">Custom</span>
              </div>
              <p className="text-sm text-slate-500 mt-2">Contact us for pricing</p>
            </div>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Unlimited resources</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Enterprise AI features</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Real-time monitoring</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Dedicated support team</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Unlimited user seats</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">Custom integrations</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                <span className="text-slate-700">SLA guarantee</span>
              </li>
            </ul>
            <Link href="/dashboard" className="block text-center px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold rounded-lg transition-colors">
              Contact Sales
            </Link>
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto mt-20">
          <h2 className="text-4xl font-extrabold text-slate-900 mb-12 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <div className="card-premium p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Is there a free trial?
              </h3>
              <p className="text-slate-600">
                Yes! We offer a 14-day free trial with full access to all features. No credit card required.
              </p>
            </div>
            <div className="card-premium p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Can I change plans later?
              </h3>
              <p className="text-slate-600">
                Absolutely. You can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </div>
            <div className="card-premium p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                What payment methods do you accept?
              </h3>
              <p className="text-slate-600">
                We accept all major credit cards, ACH transfers, and can provide invoicing for annual contracts.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
