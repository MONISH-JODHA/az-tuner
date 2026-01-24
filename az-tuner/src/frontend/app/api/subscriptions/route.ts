import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/subscriptions - List all subscriptions for the authenticated user
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userEmail = session.user.email;
    const userRole = session.user.role || 'user';

    if (!userEmail) {
      return NextResponse.json(
        { error: 'Email not found in session' },
        { status: 400 }
      );
    }

    // Get user from database, create if doesn't exist
    let user = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!user) {
      // Auto-create user from Google OAuth session
      user = await prisma.user.create({
        data: {
          email: userEmail,
          name: session.user.name || userEmail.split('@')[0],
          role: 'user', // Default role for new users
        },
      });
      console.log(`Created new user: ${userEmail}`);
    }

    let subscriptions;

    // Admin can see all subscriptions
    if (userRole === 'admin') {
      subscriptions = await prisma.subscription.findMany({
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
        orderBy: {
          createdAt: 'desc',
        },
      });
    } else {
      // Regular users only see their own subscriptions
      subscriptions = await prisma.subscription.findMany({
        where: {
          access: {
            some: {
              userId: user.id,
            },
          },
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
        orderBy: {
          createdAt: 'desc',
        },
      });
    }

    return NextResponse.json({ subscriptions });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/subscriptions - Add a new subscription
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      azureSubscriptionId,
      azureSubscriptionName,
      tenantId,
      clientId,
      clientSecret,
    } = body;

    // Validate required fields
    if (!azureSubscriptionId || !azureSubscriptionName || !tenantId || !clientId || !clientSecret) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const userEmail = session.user.email;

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

    // Check if subscription already exists
    const existingSubscription = await prisma.subscription.findUnique({
      where: { azureSubscriptionId },
    });

    if (existingSubscription) {
      return NextResponse.json(
        { error: 'Subscription already exists' },
        { status: 409 }
      );
    }

    // TODO: Store clientSecret in Azure Key Vault instead of database
    // For now, we'll store it encrypted in the database
    // In production, this should be stored in Azure Key Vault

    // Create subscription and grant access to the user
    const subscription = await prisma.subscription.create({
      data: {
        azureSubscriptionId,
        azureSubscriptionName,
        tenantId,
        clientId,
        clientSecret, // TODO: Encrypt this or store in Key Vault
        status: 'active',
        access: {
          create: {
            userId: user.id,
            accessLevel: 'owner',
          },
        },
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

    // Log the creation
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'subscription_created',
        resourceType: 'subscription',
        resourceId: subscription.id,
        details: `Created subscription ${azureSubscriptionName}`,
      },
    });

    return NextResponse.json({ subscription }, { status: 201 });
  } catch (error) {
    console.error('Error creating subscription:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
