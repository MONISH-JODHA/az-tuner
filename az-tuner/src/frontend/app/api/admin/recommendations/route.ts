import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-middleware';
import { prisma } from '@/lib/prisma';

// GET /api/admin/recommendations - Get all recommendations across all subscriptions
export async function GET(request: Request) {
  const adminCheck = await requireAdmin();
  if (adminCheck) return adminCheck;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'active';

    const recommendations = await prisma.recommendation.findMany({
      where: status !== 'all' ? { status } : undefined,
      include: {
        subscription: {
          select: {
            id: true,
            azureSubscriptionName: true,
            azureSubscriptionId: true,
            owner: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: [
        { estimatedMonthlySavings: 'desc' },
        { createdAt: 'desc' },
      ],
      take: 100, // Limit to 100 for performance
    });

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recommendations' },
      { status: 500 }
    );
  }
}
