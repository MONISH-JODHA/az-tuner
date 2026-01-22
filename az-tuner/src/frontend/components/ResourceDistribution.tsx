import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface ResourceDistributionProps {
  data: any[];
}

export default function ResourceDistribution({ data }: ResourceDistributionProps) {
  // Group by resource type
  const distribution = data.reduce((acc: any, item) => {
    const type = item.resourceType;
    if (!acc[type]) {
      acc[type] = { name: type, count: 0, savings: 0 };
    }
    acc[type].count++;
    acc[type].savings += item.estimatedMonthlySavings;
    return acc;
  }, {});

  const chartData = Object.values(distribution);
  
  const COLORS = ['#3b82f6', '#ec4899', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="card-premium p-8">
      <h3 className="text-2xl font-bold text-slate-900 mb-6">Resource Distribution</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pie Chart */}
        <div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="count"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Stats List */}
        <div className="space-y-3">
          {chartData.map((item: any, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                ></div>
                <div>
                  <div className="font-semibold text-slate-900">{item.name}</div>
                  <div className="text-sm text-slate-500">{item.count} resources</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-green-600">${item.savings.toFixed(2)}</div>
                <div className="text-xs text-slate-500">potential savings</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
