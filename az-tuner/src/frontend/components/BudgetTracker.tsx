import React, { useState } from 'react';
import { DollarSign, TrendingUp, AlertTriangle, Target, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

interface BudgetTrackerProps {
  currentSpend: number;
  monthlyBudget?: number;
}

export default function BudgetTracker({ currentSpend, monthlyBudget = 5000 }: BudgetTrackerProps) {
  const [budget, setBudget] = useState(monthlyBudget);
  const [isEditing, setIsEditing] = useState(false);
  
  const percentUsed = (currentSpend / budget) * 100;
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const currentDay = new Date().getDate();
  const expectedSpend = (budget / daysInMonth) * currentDay;
  const variance = currentSpend - expectedSpend;
  const isOverBudget = percentUsed > 100;
  const isWarning = percentUsed > 80;

  const handleSaveBudget = () => {
    toast.success('Budget updated successfully!');
    setIsEditing(false);
  };

  return (
    <div className="card-premium p-8 mb-12">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-2">Monthly Budget Tracker</h3>
          <p className="text-slate-600">Monitor your cloud spending against budget</p>
        </div>
        
        <div className="text-right">
          {isEditing ? (
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-600">$</span>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-32 px-3 py-2 border border-slate-300 rounded-lg text-right font-bold text-xl"
                autoFocus
              />
              <button
                onClick={handleSaveBudget}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-semibold"
              >
                Save
              </button>
            </div>
          ) : (
            <div>
              <div className="text-sm font-semibold text-slate-500 mb-1">Monthly Budget</div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-slate-900">${budget.toLocaleString()}</span>
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-blue-600 hover:text-blue-700 text-sm font-semibold"
                >
                  Edit
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-slate-600">Budget Used</span>
          <span className={`text-sm font-bold ${
            isOverBudget ? 'text-red-600' : isWarning ? 'text-amber-600' : 'text-green-600'
          }`}>
            {percentUsed.toFixed(1)}%
          </span>
        </div>
        <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              isOverBudget ? 'bg-red-500' : isWarning ? 'bg-amber-500' : 'bg-green-500'
            }`}
            style={{ width: `${Math.min(percentUsed, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="text-blue-600" size={20} />
            <span className="text-xs font-semibold text-slate-600 uppercase">Current Spend</span>
          </div>
          <div className="text-2xl font-bold text-slate-900">${currentSpend.toLocaleString()}</div>
        </div>

        <div className="bg-slate-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="text-purple-600" size={20} />
            <span className="text-xs font-semibold text-slate-600 uppercase">Expected</span>
          </div>
          <div className="text-2xl font-bold text-slate-900">${expectedSpend.toLocaleString()}</div>
        </div>

        <div className="bg-slate-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className={variance > 0 ? 'text-red-600' : 'text-green-600'} size={20} />
            <span className="text-xs font-semibold text-slate-600 uppercase">Variance</span>
          </div>
          <div className={`text-2xl font-bold ${variance > 0 ? 'text-red-600' : 'text-green-600'}`}>
            {variance > 0 ? '+' : ''}${variance.toLocaleString()}
          </div>
        </div>

        <div className="bg-slate-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="text-indigo-600" size={20} />
            <span className="text-xs font-semibold text-slate-600 uppercase">Remaining</span>
          </div>
          <div className="text-2xl font-bold text-slate-900">${(budget - currentSpend).toLocaleString()}</div>
        </div>
      </div>

      {/* Alert Banner */}
      {isOverBudget && (
        <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangle className="text-red-600 flex-shrink-0" size={20} />
          <div>
            <h4 className="font-bold text-red-900 mb-1">Budget Exceeded!</h4>
            <p className="text-sm text-red-700">
              You've exceeded your monthly budget by ${(currentSpend - budget).toLocaleString()}. 
              Review your spending and consider optimization recommendations.
            </p>
          </div>
        </div>
      )}

      {isWarning && !isOverBudget && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangle className="text-amber-600 flex-shrink-0" size={20} />
          <div>
            <h4 className="font-bold text-amber-900 mb-1">Budget Warning</h4>
            <p className="text-sm text-amber-700">
              You're at {percentUsed.toFixed(0)}% of your monthly budget. Monitor your spending closely.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
