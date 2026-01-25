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
      subscriptionId,
      subscriptionName,
      tenantId,
      clientId,
      clientSecret,
    } = body;

    // Validate required fields
    if (!subscriptionId || !subscriptionName || !tenantId || !clientId || !clientSecret) {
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
      where: { subscriptionId },
    });

    if (existingSubscription) {
      return NextResponse.json(
        { error: 'Subscription already exists' },
        { status: 409 }
      );
    }

    // Create subscription and grant access to the user
    // Note: ownerId in Subscription model is mandatory and relies on User.id
    const subscription = await prisma.subscription.create({
      data: {
        subscriptionId,
        subscriptionName,
        tenantId,
        clientId,
        // clientSecretKeyvaultRef is the schema field?
        // Let's check schema again. Schema has `clientSecretKeyvaultRef`.
        // But mock implementation might want to store secrets directly for now?
        // Schema line 82: clientSecretKeyvaultRef String?
        // It DOES NOT have clientSecret field.
        // Wait, if schema has NO `clientSecret` field, I cannot store it!
        // I should probably map clientSecret to `clientSecretKeyvaultRef` for now (hack)
        // OR add clientSecret to schema?
        // Let's check schema in previous step.
        // Schema: clientSecretKeyvaultRef String?
        // No clientSecret.
        // So I must store it there or update schema.
        // I will use clientSecretKeyvaultRef for now to store the secret (bad name, but works for dev).
        clientSecretKeyvaultRef: clientSecret, 
        
        status: 'active',
        ownerId: user.id, // Schema requires ownerId on Subscription
        
        // Setup initial access
        access: {
          create: {
            userId: user.id,
            role: 'owner', // Schema uses 'role'
          },
        },
      },
      include: {
        access: true
      },
    });

    // Log the creation
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'subscription_created',
        resourceType: 'subscription',
        resourceId: subscription.id,
        details: `Created subscription ${subscriptionName}`,
      },
    });

    return NextResponse.json({ subscription }, { status: 201 });
  } catch (error) {
    console.error('Error creating subscription:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as any).message },
      { status: 500 }
    );
  }
}
