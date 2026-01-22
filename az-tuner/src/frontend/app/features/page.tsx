import React from 'react';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import { Check, Zap, Shield, TrendingUp, BarChart, Bell, Users, Lock, ArrowRight } from 'lucide-react';

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Navbar />

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-8 py-20">
        <div className="text-center max-w-4xl mx-auto mb-20">
          <h1 className="text-6xl font-extrabold text-slate-900 mb-6">
            Powerful Features for{' '}
            <span className="bg-gradient-to-r from-blue-600 to-pink-600 bg-clip-text text-transparent">
              Cloud Excellence
            </span>
          </h1>
          <p className="text-xl text-slate-600 leading-relaxed">
            Everything you need to optimize, monitor, and secure your Azure cloud infrastructure
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          <div className="card-premium p-8 hover:border-blue-200">
            <div className="p-3 bg-blue-50 rounded-xl w-fit mb-6">
              <TrendingUp className="text-blue-600" size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-4">Real-Time Cost Analysis</h3>
            <p className="text-slate-600 leading-relaxed mb-6">
              Monitor your cloud spending in real-time with detailed breakdowns by service, 
              region, and resource group.
            </p>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Live cost tracking</span>
              </li>
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Custom alerts</span>
              </li>
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Trend forecasting</span>
              </li>
            </ul>
          </div>

          <div className="card-premium p-8 hover:border-pink-200">
            <div className="p-3 bg-pink-50 rounded-xl w-fit mb-6">
              <Zap className="text-pink-600" size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-4">AI-Powered Recommendations</h3>
            <p className="text-slate-600 leading-relaxed mb-6">
              Get intelligent, actionable recommendations powered by machine learning 
              to optimize your infrastructure.
            </p>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Smart rightsizing</span>
              </li>
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Waste detection</span>
              </li>
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Auto-optimization</span>
              </li>
            </ul>
          </div>

          <div className="card-premium p-8 hover:border-indigo-200">
            <div className="p-3 bg-indigo-50 rounded-xl w-fit mb-6">
              <Shield className="text-indigo-600" size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-4">Enterprise Security</h3>
            <p className="text-slate-600 leading-relaxed mb-6">
              Bank-level encryption and compliance certifications to keep your 
              cloud data secure.
            </p>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>SOC 2 Type II</span>
              </li>
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Read-only access</span>
              </li>
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Audit logs</span>
              </li>
            </ul>
          </div>

          <div className="card-premium p-8 hover:border-green-200">
            <div className="p-3 bg-green-50 rounded-xl w-fit mb-6">
              <BarChart className="text-green-600" size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-4">Advanced Analytics</h3>
            <p className="text-slate-600 leading-relaxed mb-6">
              Deep insights into usage patterns, resource allocation, and optimization opportunities.
            </p>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Custom dashboards</span>
              </li>
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Historical trends</span>
              </li>
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Export reports</span>
              </li>
            </ul>
          </div>

          <div className="card-premium p-8 hover:border-purple-200">
            <div className="p-3 bg-purple-50 rounded-xl w-fit mb-6">
              <Bell className="text-purple-600" size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-4">Smart Alerts</h3>
            <p className="text-slate-600 leading-relaxed mb-6">
              Stay informed with intelligent notifications about cost spikes, 
              anomalies, and optimization opportunities.
            </p>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Budget thresholds</span>
              </li>
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Anomaly detection</span>
              </li>
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Multi-channel delivery</span>
              </li>
            </ul>
          </div>

          <div className="card-premium p-8 hover:border-amber-200">
            <div className="p-3 bg-amber-50 rounded-xl w-fit mb-6">
              <Users className="text-amber-600" size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-4">Team Collaboration</h3>
            <p className="text-slate-600 leading-relaxed mb-6">
              Work together with role-based access control, shared dashboards, 
              and team workflows.
            </p>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>RBAC permissions</span>
              </li>
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Shared workspaces</span>
              </li>
              <li className="flex items-center gap-2 text-slate-700">
                <Check className="text-green-600" size={18} />
                <span>Activity tracking</span>
              </li>
            </ul>
          </div>
        </div>

        {/* CTA */}
        <div className="card-premium p-12 text-center bg-gradient-to-r from-blue-50 to-pink-50">
          <h2 className="text-4xl font-extrabold text-slate-900 mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            Join hundreds of enterprises optimizing their cloud with CloudKeeper
          </p>
          <Link href="/dashboard" className="btn-primary inline-flex items-center gap-3 text-lg px-8 py-4">
            Start Free Trial
            <ArrowRight size={24} />
          </Link>
        </div>
      </section>
    </div>
  );
}
