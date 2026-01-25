import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.redirect(new URL('/auth/signin', req.url));
  }

  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const isMock = searchParams.get('mock') === 'true';

  if (!code) {
    return NextResponse.json({ error: 'No code provided' }, { status: 400 });
  }

  try {
    let subscriptions = [];

    if (isMock) {
        // MOCK DATA: Simulate Azure subscriptions
        await new Promise(resolve => setTimeout(resolve, 1500)); // Fake network delay
        subscriptions = [
            {
                subscriptionId: `sub-mock-${Date.now()}-1`,
                displayName: 'Pay-As-You-Go Dev',
                subscriptionIdGUID: '00000000-0000-0000-0000-000000000001',
                tenantId: 'mock-tenant-id'
            },
            {
                subscriptionId: `sub-mock-${Date.now()}-2`,
                displayName: 'Production Workloads',
                subscriptionIdGUID: '00000000-0000-0000-0000-000000000002',
                tenantId: 'mock-tenant-id'
            }
        ];
    } else {
        // REAL FLOW: Exchange code for token
        // TODO: Implement real token exchange
        throw new Error('Real OAuth not yet configured (Missing Secrets)');
    }

    // Upsert subscriptions in database
    for (const sub of subscriptions) {
        await (prisma as any).subscription.upsert({
            where: { subscriptionId: sub.subscriptionIdGUID },
            update: {
                subscriptionName: sub.displayName,
                status: 'active',
                lastSync: new Date()
            },
            create: {
                subscriptionId: sub.subscriptionIdGUID,
                subscriptionName: sub.displayName,
                tenantId: sub.tenantId,
                ownerId: (session.user as any).id,
                status: 'active',
                lastSync: new Date()
            }
        });

        // Grant access to current user
        await (prisma as any).subscriptionAccess.upsert({
            where: {
                userId_subscriptionId: {
                    userId: (session.user as any).id,
                    subscriptionId: (await (prisma as any).subscription.findUnique({ where: { subscriptionId: sub.subscriptionIdGUID } })).id
                }
            },
            update: { role: 'owner' },
            create: {
                userId: (session.user as any).id,
                subscriptionId: (await (prisma as any).subscription.findUnique({ where: { subscriptionId: sub.subscriptionIdGUID } })).id,
                role: 'owner'
            }
        });
    }

    // Success - Redirect to Onboarding with success query
    // This allows the Onboarding flow to detect completion
    return NextResponse.redirect(new URL('/onboarding?connected=true', req.url));

  } catch (error) {
    console.error('OAuth Error:', error);
    // Redirect back to onboarding with error
    return NextResponse.redirect(new URL('/onboarding?error=oauth_failed', req.url));
  }
}
