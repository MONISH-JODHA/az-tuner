import React from 'react';
import { ArrowRight, TrendingDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function BeforeAfterComparison({ totalSavings = 0, currentSpend = 5000 }: { totalSavings?: number; currentSpend?: number }) {
  // Generate projection for 6 months
  const monthlySavings = totalSavings;
  const projectedAfter = Math.max(0, currentSpend - monthlySavings);
  
  const data = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() + i);
    const month = d.toLocaleString('default', { month: 'short' });
    return {
        month,
        before: currentSpend,
        after: projectedAfter
    };
  });

  const totalBeforeAvg = currentSpend;
  const totalAfterAvg = projectedAfter;
  const savingsPercent = totalBeforeAvg > 0 ? ((totalBeforeAvg - totalAfterAvg) / totalBeforeAvg) * 100 : 0;
// const monthlySavings is already defined above

  return (
    <div className="card-premium p-8">
      <div className="mb-8">
        <h3 className="text-2xl font-bold text-slate-900 mb-2">Before & After Comparison</h3>
        <p className="text-slate-600">See the impact of CloudKeeper optimization</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200 rounded-xl p-6">
          <div className="text-sm font-semibold text-red-900 mb-2">Before Optimization</div>
          <div className="text-4xl font-bold text-red-600 mb-1">
            ${Math.round(totalBeforeAvg).toLocaleString()}
          </div>
          <div className="text-xs text-red-700">average monthly spend</div>
        </div>

        <div className="bg-white border-2 border-slate-200 rounded-xl p-6 flex items-center justify-center">
          <div className="text-center">
            <ArrowRight className="text-blue-600 mx-auto mb-2" size={48} />
            <div className="text-3xl font-bold text-green-600">-{savingsPercent.toFixed(0)}%</div>
            <div className="text-xs text-slate-600 mt-1">cost reduction</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
          <div className="text-sm font-semibold text-green-900 mb-2">After Optimization</div>
          <div className="text-4xl font-bold text-green-600 mb-1">
            ${Math.round(totalAfterAvg).toLocaleString()}
          </div>
          <div className="text-xs text-green-700">average monthly spend</div>
        </div>
      </div>

      {/* Chart */}
      <div className="mb-6">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
              }}
            />
            <Legend />
            <Bar dataKey="before" fill="#ef4444" name="Before" radius={[8, 8, 0, 0]} />
            <Bar dataKey="after" fill="#22c55e" name="After" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Savings Banner */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-6 text-white text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <TrendingDown size={32} />
          <div className="text-4xl font-bold">${Math.round(monthlySavings).toLocaleString()}</div>
        </div>
        <div className="text-lg font-semibold opacity-90">
          Average monthly savings with CloudKeeper
        </div>
        <div className="mt-4 text-sm opacity-75">
          That's ${Math.round(monthlySavings * 12).toLocaleString()} per year!
        </div>
      </div>
    </div>
  );
}
