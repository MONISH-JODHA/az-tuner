import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle, Shield, Zap, Sparkles, TrendingUp, DollarSign } from 'lucide-react';
import Navbar from './components/Navbar';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Navbar />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-8 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-100 rounded-full mb-8">
            <Sparkles className="text-pink-600" size={16} />
            <span className="text-sm font-semibold text-blue-600">
              AI-Powered Cloud Optimization Platform
            </span>
          </div>

          <h1 className="text-7xl font-extrabold text-slate-900 mb-6 leading-tight">
            Reduce Your Cloud Costs by{' '}
            <span className="bg-gradient-to-r from-pink-600 to-pink-500 bg-clip-text text-transparent">
              Up to 60%
            </span>
          </h1>
          
          <p className="text-2xl text-slate-600 mb-12 leading-relaxed max-w-3xl mx-auto">
            CloudKeeper Tuner automatically identifies wasteful spending, optimizes resource allocation, 
            and ensures compliance across your entire Azure infrastructure.
          </p>

          <div className="flex items-center justify-center gap-4 mb-16">
            <Link href="/dashboard" className="btn-primary inline-flex items-center gap-3 text-base px-8 py-4">
              Start Free Trial
              <ArrowRight size={20} />
            </Link>
            <Link href="/features" className="px-8 py-4 text-base font-semibold text-slate-700 bg-white border-2 border-slate-200 rounded-full hover:border-slate-300 transition-colors shadow-sm">
              Learn More
            </Link>
          </div>

          {/* Trust Badges */}
          <div className="flex items-center justify-center gap-12 pt-8 border-t border-slate-200">
            <div className="flex items-center gap-2 text-slate-600">
              <Shield className="text-green-600" size={20} />
              <span className="font-semibold">SOC 2 Certified</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Zap className="text-yellow-600" size={20} />
              <span className="font-semibold">99.9% Uptime SLA</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Sparkles className="text-blue-600" size={20} />
              <span className="font-semibold">AI-Powered Insights</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div>
              <div className="text-5xl font-extrabold text-blue-600 mb-2">$2.4M+</div>
              <div className="text-slate-600 font-semibold">Average Annual Savings</div>
            </div>
            <div>
              <div className="text-5xl font-extrabold text-pink-600 mb-2">500+</div>
              <div className="text-slate-600 font-semibold">Enterprise Customers</div>
            </div>
            <div>
              <div className="text-5xl font-extrabold text-indigo-600 mb-2">98%</div>
              <div className="text-slate-600 font-semibold">Customer Satisfaction</div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Benefits */}
      <section className="max-w-7xl mx-auto px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-extrabold text-slate-900 mb-4">
            Why Choose CloudKeeper?
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Automated cloud optimization that delivers measurable results from day one
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="card-premium p-8">
            <div className="p-3 bg-blue-50 rounded-xl w-fit mb-6">
              <DollarSign className="text-blue-600" size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-4">Instant Cost Savings</h3>
            <p className="text-slate-600 leading-relaxed">
              Identify and eliminate wasteful spending with AI-powered recommendations that deliver 
              immediate ROI.
            </p>
          </div>

          <div className="card-premium p-8">
            <div className="p-3 bg-pink-50 rounded-xl w-fit mb-6">
              <Sparkles className="text-pink-600" size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-4">Automated Optimization</h3>
            <p className="text-slate-600 leading-relaxed">
              Set it and forget it. Our AI continuously monitors and optimizes your cloud infrastructure 
              24/7.
            </p>
          </div>

          <div className="card-premium p-8">
            <div className="p-3 bg-indigo-50 rounded-xl w-fit mb-6">
              <Shield className="text-indigo-600" size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-4">Enterprise Security</h3>
            <p className="text-slate-600 leading-relaxed">
              Bank-level encryption, SOC 2 compliance, and read-only access ensure your data stays secure.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 py-20">
        <div className="max-w-4xl mx-auto px-8 text-center">
          <h2 className="text-5xl font-extrabold text-white mb-6">
            Ready to Optimize Your Cloud?
          </h2>
          <p className="text-xl text-blue-100 mb-10">
            Join hundreds of enterprises saving millions on cloud costs
          </p>
          <Link href="/dashboard" className="inline-flex items-center gap-3 px-8 py-4 bg-white text-blue-600 font-bold rounded-full text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all">
            Start Your Free Trial
            <ArrowRight size={24} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-8 text-center">
          <p className="text-sm">© 2026 CloudKeeper Tuner. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
