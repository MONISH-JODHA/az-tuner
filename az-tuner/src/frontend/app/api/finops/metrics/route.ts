import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Helper to seed data if empty
// Helper to seed data if empty
async function seedDataIfNeeded() {
  const count = await (prisma as any).dailySpend.count();
  if (count > 0) return;

  console.log('Seeding FinOps Data...');
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    const baseSpend = 5000 + (Math.random() * 1000);
    const potentialSavings = baseSpend * (0.15 + (Math.random() * 0.1));
    const realizedSavings = potentialSavings * (0.3 + (Math.random() * 0.2));
    
    await (prisma as any).dailySpend.create({
      data: {
        date: date,
        spend: Math.round(baseSpend),
        potentialSavings: Math.round(potentialSavings),
        realizedSavings: Math.round(realizedSavings),
        riCoverage: 60 + (Math.random() * 10) - (Math.random() * 5),
        categories: {
          create: [
             { category: 'Compute', amount: baseSpend * 0.45 },
             { category: 'Storage', amount: baseSpend * 0.25 },
             { category: 'Network', amount: baseSpend * 0.15 },
             { category: 'Database', amount: baseSpend * 0.10 },
             { category: 'Other', amount: baseSpend * 0.05 },
          ]
        }
      }
    });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await seedDataIfNeeded();

    const { searchParams } = new URL(req.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    const where: any = {};
    if (from || to) {
        where.date = {};
        if (from) where.date.gte = new Date(from);
        if (to) where.date.lte = new Date(to);
    } else {
        // Default to last 30 days if no filter provided?
        // Or if logic requires returning everything, leave empty.
        // Existing logic assumes 30 days. Let's make it explicit if needed.
        // Actually, UI handles "Last 30 days".
    }

    const data = await (prisma as any).dailySpend.findMany({
      where,
      orderBy: { date: 'asc' },
      include: { categories: true }
    });

    const trendData = data.map((d: any) => ({
        date: d.date.toISOString().split('T')[0],
        spend: d.spend,
        potentialSavings: d.potentialSavings,
        realizedSavings: d.realizedSavings,
        riCoverage: d.riCoverage
    }));

    if (trendData.length === 0) return NextResponse.json({ trends: [], metrics: null });

    // Calculate aggregates
    const currentMonth = trendData[trendData.length - 1];
    const prevMonth = trendData[0]; // simplistic comparison

    // Resource Breakdown Aggregation
    const breakdownMap: Record<string, number> = {};
    data.forEach((day: any) => {
        day.categories.forEach((cat: any) => {
            breakdownMap[cat.category] = (breakdownMap[cat.category] || 0) + cat.amount;
        });
    });

    const totalSpend = Object.values(breakdownMap).reduce((a: number, b: number) => a + b, 0);
    const resourceTypeBreakdown = Object.entries(breakdownMap).map(([name, value]) => ({
        name,
        value: Math.round(((value as number) / totalSpend) * 100),
        color: name === 'Compute' ? '#8884d8' : 
               name === 'Storage' ? '#82ca9d' :
               name === 'Network' ? '#ffc658' :
               name === 'Database' ? '#ff8042' : '#0088fe'
    }));

    const metrics = {
      totalSpend: trendData.reduce((sum: number, day: any) => sum + day.spend, 0),
      totalSavingsPotential: trendData.reduce((sum: number, day: any) => sum + day.potentialSavings, 0),
      totalRealizedSavings: trendData.reduce((sum: number, day: any) => sum + day.realizedSavings, 0),
      avgRiCoverage: Math.round(trendData.reduce((sum: number, day: any) => sum + day.riCoverage, 0) / trendData.length),
      spendTrend: ((currentMonth.spend - prevMonth.spend) / prevMonth.spend) * 100,
      resourceTypeBreakdown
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
