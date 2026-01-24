import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { resizeVM, deallocateVM, changeStorageTier, extractNewVMSize, extractStorageTier } from '@/lib/azure-actions';

// POST /api/recommendations/[id]/apply - Apply a recommendation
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

    // Validate recommendation status
    if (recommendation.status !== 'active') {
      return NextResponse.json(
        { error: 'Recommendation is not active' },
        { status: 400 }
      );
    }

    // Determine action type and execute
    let result;
    const credentials = {
      tenantId: recommendation.subscription.tenantId,
      clientId: recommendation.subscription.clientId!,
      clientSecret: recommendation.subscription.clientSecret!,
      subscriptionId: recommendation.subscription.azureSubscriptionId,
    };

    const recType = recommendation.recommendation.toLowerCase();

    if (recType.includes('resize')) {
      const newSize = extractNewVMSize(recommendation.recommendation);
      if (!newSize) {
        return NextResponse.json(
          { error: 'Could not determine new VM size from recommendation' },
          { status: 400 }
        );
      }
      result = await resizeVM(credentials, recommendation.resourceId, newSize);
    } else if (recType.includes('deallocate')) {
      result = await deallocateVM(credentials, recommendation.resourceId);
    } else if (recType.includes('storage') && recType.includes('tier')) {
      const newTier = extractStorageTier(recommendation.recommendation);
      if (!newTier) {
        return NextResponse.json(
          { error: 'Could not determine new storage tier from recommendation' },
          { status: 400 }
        );
      }
      result = await changeStorageTier(credentials, recommendation.resourceId, newTier);
    } else {
      return NextResponse.json(
        { error: 'This recommendation type cannot be automatically applied' },
        { status: 400 }
      );
    }

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || result.message },
        { status: 500 }
      );
    }

    // Update recommendation status
    await prisma.recommendation.update({
      where: { id: recommendationId },
      data: {
        status: 'applied',
        appliedAt: new Date(),
      },
    });

    // Log the action
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        subscriptionId: recommendation.subscriptionId,
        action: 'recommendation_applied',
        resourceType: 'recommendation',
        resourceId: recommendationId,
        details: result.message,
      },
    });

    return NextResponse.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error('Error applying recommendation:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
