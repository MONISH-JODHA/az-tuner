import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/subscriptions/[id] - Get a specific subscription
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const subscriptionId = params.id;
    const userEmail = session.user.email;
    const userRole = session.user.role || 'user';

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: userEmail! },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch the subscription
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        access: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
        },
        recommendations: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 10, // Latest 10 recommendations
        },
        scanHistory: {
          orderBy: {
            scannedAt: 'desc',
          },
          take: 5, // Latest 5 scans
        },
      },
    });

    if (!subscription) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      );
    }

    // Check if user has access (admin or has explicit access)
    const hasAccess =
      userRole === 'admin' ||
      subscription.access.some(access => access.userId === user.id);

    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    // Don't expose clientSecret in response
    const { clientSecret, ...subscriptionData } = subscription;

    return NextResponse.json({ subscription: subscriptionData });
  } catch (error) {
    console.error('Error fetching subscription:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/subscriptions/[id] - Delete a subscription
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const subscriptionId = params.id;
    const userEmail = session.user.email;
    const userRole = session.user.role || 'user';

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: userEmail! },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch the subscription
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        access: true,
      },
    });

    if (!subscription) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      );
    }

    // Check if user is admin or owner of this subscription
    const isOwner = subscription.access.some(
      access => access.userId === user.id && access.accessLevel === 'owner'
    );

    if (userRole !== 'admin' && !isOwner) {
      return NextResponse.json(
        { error: 'Only admins or subscription owners can delete subscriptions' },
        { status: 403 }
      );
    }

    // Delete the subscription (cascade will handle related records)
    await prisma.subscription.delete({
      where: { id: subscriptionId },
    });

    // Log the deletion
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'subscription_deleted',
        resourceType: 'subscription',
        resourceId: subscriptionId,
        details: `Deleted subscription ${subscription.azureSubscriptionName}`,
      },
    });

    return NextResponse.json(
      { message: 'Subscription deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting subscription:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PATCH /api/subscriptions/[id] - Update subscription details
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const subscriptionId = params.id;
    const userEmail = session.user.email;
    const userRole = session.user.role || 'user';

    const body = await request.json();
    const { azureSubscriptionName, clientId, clientSecret, status } = body;

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: userEmail! },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch the subscription
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        access: true,
      },
    });

    if (!subscription) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      );
    }

    // Check if user is admin or owner
    const isOwner = subscription.access.some(
      access => access.userId === user.id && access.accessLevel === 'owner'
    );

    if (userRole !== 'admin' && !isOwner) {
      return NextResponse.json(
        { error: 'Only admins or subscription owners can update subscriptions' },
        { status: 403 }
      );
    }

    // Update the subscription
    const updatedSubscription = await prisma.subscription.update({
      where: { id: subscriptionId },
      data: {
        ...(azureSubscriptionName && { azureSubscriptionName }),
        ...(clientId && { clientId }),
        ...(clientSecret && { clientSecret }), // TODO: Store in Key Vault
        ...(status && { status }),
        updatedAt: new Date(),
      },
      include: {
        access: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
        },
      },
    });

    // Log the update
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'subscription_updated',
        resourceType: 'subscription',
        resourceId: subscriptionId,
        details: `Updated subscription ${subscription.azureSubscriptionName}`,
      },
    });

    // Don't expose clientSecret in response
    const { clientSecret: _, ...subscriptionData } = updatedSubscription;

    return NextResponse.json({ subscription: subscriptionData });
  } catch (error) {
    console.error('Error updating subscription:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
