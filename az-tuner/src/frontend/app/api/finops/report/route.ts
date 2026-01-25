import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    const where: any = {};
    if (from || to) {
        where.date = {};
        if (from) where.date.gte = new Date(from);
        if (to) where.date.lte = new Date(to);
    }

    const data = await (prisma as any).dailySpend.findMany({
      where,
      orderBy: { date: 'asc' },
      include: { categories: true }
    });

    // Generate CSV
    const header = ['Date', 'Total Spend', 'Potential Savings', 'Realized Savings', 'RI Coverage (%)', 'Top Category', 'Top Category Spend'];
    const rows = data.map((d: any) => {
        // Find top category (clone array first to avoid mutating readonly props)
        const topCat = d.categories && d.categories.length > 0
            ? [...d.categories].sort((a: any, b: any) => b.amount - a.amount)[0]
            : null;
        
        return [
            d.date instanceof Date ? d.date.toISOString().split('T')[0] : String(d.date),
            d.spend,
            d.potentialSavings,
            d.realizedSavings,
            typeof d.riCoverage === 'number' ? d.riCoverage.toFixed(1) : '0.0',
            topCat ? topCat.category : 'N/A',
            topCat ? topCat.amount.toFixed(2) : '0'
        ].join(',');
    });

    const csv = [header.join(','), ...rows].join('\n');

    return new NextResponse(csv, {
        headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="finops-report-${new Date().toISOString().split('T')[0]}.csv"`
        }
    });

  } catch (error) {
    console.error('Error generating report:', error);
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
  }
}
