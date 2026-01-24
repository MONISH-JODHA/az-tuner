import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-middleware';
import { prisma } from '@/lib/prisma';

// GET /api/admin/stats - System-wide statistics
export async function GET() {
  const adminCheck = await requireAdmin();
  if (adminCheck) return adminCheck;

  try {
    // Get total counts
    const [
      totalUsers,
      totalSubscriptions,
      activeSubscriptions,
      totalRecommendations,
      activeRecommendations,
      totalScans,
      completedScans,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.subscription.count(),
      prisma.subscription.count({ where: { status: 'active' } }),
      prisma.recommendation.count(),
      prisma.recommendation.count({ where: { status: 'active' } }),
      prisma.scanHistory.count(),
      prisma.scanHistory.count({ where: { status: 'completed' } }),
    ]);

    // Calculate total potential savings
    const savingsData = await prisma.recommendation.aggregate({
      where: { status: 'active' },
      _sum: {
        estimatedMonthlySavings: true,
        estimatedAnnualSavings: true,
      },
    });

    // Get recent activity (last 10 actions)
    const recentActivity = await prisma.auditLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Get scan success rate
    const failedScans = await prisma.scanHistory.count({ where: { status: 'failed' } });
    const scanSuccessRate =
      totalScans > 0 ? ((completedScans / totalScans) * 100).toFixed(1) : '0';

    return NextResponse.json({
      stats: {
        users: {
          total: totalUsers,
        },
        subscriptions: {
          total: totalSubscriptions,
          active: activeSubscriptions,
          inactive: totalSubscriptions - activeSubscriptions,
        },
        recommendations: {
          total: totalRecommendations,
          active: activeRecommendations,
          dismissed: totalRecommendations - activeRecommendations,
        },
        scans: {
          total: totalScans,
          completed: completedScans,
          failed: failedScans,
          successRate: `${scanSuccessRate}%`,
        },
        savings: {
          totalMonthly: savingsData._sum.estimatedMonthlySavings || 0,
          totalAnnual: savingsData._sum.estimatedAnnualSavings || 0,
        },
      },
      recentActivity: recentActivity.map(activity => ({
        id: activity.id,
        action: activity.action,
        user: activity.user?.name || activity.user?.email || 'Unknown',
        details: activity.details,
        timestamp: activity.createdAt,
      })),
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
}
