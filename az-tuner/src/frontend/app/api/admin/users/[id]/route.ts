import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-middleware';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const adminCheck = await requireAdmin();
  if (adminCheck) return adminCheck;

  try {
    const { id } = await params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        ownedSubscriptions: {
          select: {
            id: true,
            subscriptionName: true,
            subscriptionId: true,
            status: true,
          }
        },
        subscriptionAccess: {
          include: {
            subscription: {
              select: {
                id: true,
                subscriptionName: true,
                subscriptionId: true,
                status: true,
              }
            }
          }
        },
        auditLogs: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            action: true,
            resourceType: true,
            details: true,
            createdAt: true,
            success: true,
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Error fetching user details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user details' },
      { status: 500 }
    );
  }
}

