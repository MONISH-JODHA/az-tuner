import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// POST /api/recommendations/[id]/dismiss - Dismiss a recommendation
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const recommendationId = params.id;
    const body = await request.json();
    const { reason } = body;

    if (!reason) {
      return NextResponse.json(
        { error: 'Dismissal reason is required' },
        { status: 400 }
      );
    }

    // Get recommendation with subscription details
    const recommendation = await prisma.recommendation.findUnique({
      where: { id: recommendationId },
      include: {
        subscription: {
          include: {
            access: true,
          },
        },
      },
    });

    if (!recommendation) {
      return NextResponse.json(
        { error: 'Recommendation not found' },
        { status: 404 }
      );
    }

    // Check access
    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const hasAccess =
      session.user.role === 'admin' ||
      recommendation.subscription.access.some((a: any) => a.userId === user.id);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Update recommendation status
    await prisma.recommendation.update({
      where: { id: recommendationId },
      data: {
        status: 'dismissed',
        dismissedAt: new Date(),
        dismissedBy: user.id,
        dismissalReason: reason,
      },
    });

    // Log the dismissal
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        subscriptionId: recommendation.subscriptionId,
        action: 'recommendation_dismissed',
        resourceType: 'recommendation',
        resourceId: recommendationId,
        details: `Dismissed: ${reason}`,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Recommendation dismissed successfully',
    });
  } catch (error) {
    console.error('Error dismissing recommendation:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
