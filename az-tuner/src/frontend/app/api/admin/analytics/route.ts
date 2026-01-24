import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-middleware';
import { prisma } from '@/lib/prisma';

// GET /api/admin/analytics - Get analytics data
export async function GET() {
  const adminCheck = await requireAdmin();
  if (adminCheck) return adminCheck;

  try {
    // Get recommendations by category
    const recommendationsByCategory = await prisma.recommendation.groupBy({
      by: ['category'],
      where: { status: 'active' },
      _count: { id: true },
      _sum: {
        estimatedMonthlySavings: true,
        estimatedAnnualSavings: true,
      },
    });

    // Get recommendations by risk
    const recommendationsByRisk = await prisma.recommendation.groupBy({
      by: ['risk'],
      where: { status: 'active' },
      _count: { id: true },
      _sum: { estimatedMonthlySavings: true },
    });

    // Get recommendations by resource type
    const recommendationsByType = await prisma.recommendation.groupBy({
      by: ['resourceType'],
      where: { status: 'active' },
      _count: { id: true },
      _sum: { estimatedMonthlySavings: true },
      orderBy: {
        _count: { id: 'desc' },
      },
      take: 10,
    });

    // Get scan history over time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const scanHistory = await prisma.scanHistory.findMany({
      where: {
        scannedAt: { gte: thirtyDaysAgo },
      },
      select: {
        scannedAt: true,
        status: true,
        recommendationsFound: true,
        resourcesScanned: true,
      },
      orderBy: { scannedAt: 'asc' },
    });

    // Get recommendations created over time
    const recommendationsOverTime = await prisma.recommendation.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: { gte: thirtyDaysAgo },
        status: 'active',
      },
      _count: { id: true },
      _sum: { estimatedMonthlySavings: true },
    });

    // Get top recommendations by savings
    const topRecommendations = await prisma.recommendation.findMany({
      where: { status: 'active' },
      select: {
        recommendation: true,
        estimatedMonthlySavings: true,
        risk: true,
        category: true,
      },
      orderBy: { estimatedMonthlySavings: 'desc' },
      take: 10,
    });

    // Get applied vs dismissed vs active
    const recommendationStatus = await prisma.recommendation.groupBy({
      by: ['status'],
      _count: { id: true },
    });

    return NextResponse.json({
      categoryBreakdown: recommendationsByCategory.map(item => ({
        category: item.category,
        count: item._count.id,
        monthlySavings: item._sum.estimatedMonthlySavings || 0,
        annualSavings: item._sum.estimatedAnnualSavings || 0,
      })),
      riskBreakdown: recommendationsByRisk.map(item => ({
        risk: item.risk,
        count: item._count.id,
        monthlySavings: item._sum.estimatedMonthlySavings || 0,
      })),
      typeBreakdown: recommendationsByType.map(item => ({
        type: item.resourceType,
        count: item._count.id,
        monthlySavings: item._sum.estimatedMonthlySavings || 0,
      })),
      scanHistory: scanHistory.map(scan => ({
        date: scan.scannedAt.toISOString().split('T')[0],
        status: scan.status,
        recommendations: scan.recommendationsFound || 0,
        resources: scan.resourcesScanned || 0,
      })),
      topRecommendations,
      statusBreakdown: recommendationStatus.map(item => ({
        status: item.status,
        count: item._count.id,
      })),
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics data' },
      { status: 500 }
    );
  }
}
