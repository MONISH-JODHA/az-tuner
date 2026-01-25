import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

// Mock data generator for 30-day trend
const generateTrendData = () => {
  const data = [];
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Randomize some realistic looking data
    const baseSpend = 5000 + (Math.random() * 1000);
    const potentialSavings = baseSpend * (0.15 + (Math.random() * 0.1)); // 15-25% savings
    const realizedSavings = potentialSavings * (0.3 + (Math.random() * 0.2)); // 30-50% realized
    
    data.push({
      date: date.toISOString().split('T')[0],
      spend: Math.round(baseSpend),
      potentialSavings: Math.round(potentialSavings),
      realizedSavings: Math.round(realizedSavings),
      riCoverage: 60 + (Math.random() * 10) - (Math.random() * 5), // 55-75%
    });
  }
  return data;
};

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const trendData = generateTrendData();

    // Calculate aggregates
    const currentMonth = trendData[trendData.length - 1];
    const prevMonth = trendData[0]; // simplistic comparison

    const metrics = {
      totalSpend: trendData.reduce((sum, day) => sum + day.spend, 0),
      totalSavingsPotential: trendData.reduce((sum, day) => sum + day.potentialSavings, 0),
      totalRealizedSavings: trendData.reduce((sum, day) => sum + day.realizedSavings, 0),
      avgRiCoverage: Math.round(trendData.reduce((sum, day) => sum + day.riCoverage, 0) / trendData.length),
      spendTrend: ((currentMonth.spend - prevMonth.spend) / prevMonth.spend) * 100,
      resourceTypeBreakdown: [
        { name: 'Compute', value: 45, color: '#8884d8' },
        { name: 'Storage', value: 25, color: '#82ca9d' },
        { name: 'Network', value: 15, color: '#ffc658' },
        { name: 'Database', value: 10, color: '#ff8042' },
        { name: 'Other', value: 5, color: '#0088fe' },
      ]
    };

    return NextResponse.json({
      trends: trendData,
      metrics
    });
  } catch (error) {
    console.error('Error fetching FinOps metrics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch metrics' },
      { status: 500 }
    );
  }
}
