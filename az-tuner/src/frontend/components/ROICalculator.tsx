import React, { useState } from 'react';
import { Calculator, TrendingUp, DollarSign, Calendar } from 'lucide-react';

export default function ROICalculator() {
  const [currentSpend, setCurrentSpend] = useState(5000);
  const [savingsPercent, setSavingsPercent] = useState(35);
  
  const monthlySavings = (currentSpend * savingsPercent) / 100;
  const annualSavings = monthlySavings * 12;
  const threeYearSavings = annualSavings * 3;
  const setupCost = 0; // Free tier
  const paybackMonths = setupCost / monthlySavings;

  return (
    <div className="card-premium p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-blue-50 rounded-xl">
          <Calculator className="text-blue-600" size={28} />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-slate-900">ROI Calculator</h3>
          <p className="text-slate-600">See your potential savings</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Current Monthly Cloud Spend
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">
                $
              </span>
              <input
                type="range"
                min="1000"
                max="50000"
                step="1000"
                value={currentSpend}
                onChange={(e) => setCurrentSpend(Number(e.target.value))}
                className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
            <div className="text-center mt-2">
              <span className="text-3xl font-bold text-slate-900">
                ${currentSpend.toLocaleString()}
              </span>
              <span className="text-slate-500 ml-2">/ month</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Expected Savings
            </label>
            <input
              type="range"
              min="10"
              max="60"
              step="5"
              value={savingsPercent}
              onChange={(e) => setSavingsPercent(Number(e.target.value))}
              className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-green-600"
            />
            <div className="text-center mt-2">
              <span className="text-3xl font-bold text-green-600">
                {savingsPercent}%
              </span>
              <span className="text-slate-500 ml-2">reduction</span>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="text-green-600" size={20} />
              <span className="text-sm font-semibold text-green-900">Monthly Savings</span>
            </div>
            <div className="text-4xl font-bold text-green-600">
              ${monthlySavings.toLocaleString()}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="text-blue-600" size={20} />
              <span className="text-sm font-semibold text-blue-900">Annual Savings</span>
            </div>
            <div className="text-4xl font-bold text-blue-600">
              ${annualSavings.toLocaleString()}
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="text-purple-600" size={20} />
              <span className="text-sm font-semibold text-purple-900">3-Year Savings</span>
            </div>
            <div className="text-4xl font-bold text-purple-600">
              ${threeYearSavings.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="mt-8 p-6 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl text-center text-white">
        <h4 className="text-2xl font-bold mb-2">
          Save ${monthlySavings.toLocaleString()} per month
        </h4>
        <p className="mb-4 opacity-90">
          Start optimizing your cloud infrastructure today
        </p>
        <button className="px-8 py-3 bg-white text-blue-600 font-bold rounded-lg hover:bg-blue-50 transition-colors">
          Get Started Free
        </button>
      </div>
    </div>
  );
}
