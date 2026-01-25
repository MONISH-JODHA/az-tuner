import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
// import { PrismaClient } from '@prisma/client';

// const prisma = new PrismaClient();

export async function GET(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const orgId = params.id;

    // Check Global Admin or Membership
    const isGlobalAdmin = session.user.role === 'admin';
    let role = 'viewer';

    if (isGlobalAdmin) {
        role = 'owner'; // Treat as owner for permissions
    } else {
        const membership = await prisma.organizationMember.findUnique({
            where: {
                userId_organizationId: {
                    userId: session.user.id,
                    organizationId: orgId
                }
            }
        });

        if (!membership) {
            return NextResponse.json({ error: 'Access denied' }, { status: 403 });
        }
        role = membership.role;
    }

    // Fetch details
    const org = await prisma.organization.findUnique({
      where: { id: orgId },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, image: true }
            }
          }
        },
        subscriptions: true
      }
    });

    if (!org) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
    }

    return NextResponse.json({ 
        organization: org,
        currentUserRole: role 
    });

  } catch (error: any) {
    console.error('Error fetching org details:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// UPDATE Organization
export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const orgId = params.id;
    const { name } = await req.json();

    // Permissions: Global Admin OR Org Owner
    const isGlobalAdmin = session.user.role === 'admin';
    let canEdit = isGlobalAdmin;

    if (!canEdit) {
        const membership = await prisma.organizationMember.findUnique({
             where: { userId_organizationId: { userId: session.user.id, organizationId: orgId } }
        });
        if (membership && membership.role === 'owner') canEdit = true;
    }

    if (!canEdit) return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });

    const updated = await prisma.organization.update({
        where: { id: orgId },
        data: { name, slug: name.toLowerCase().replace(/\s+/g, '-') }
    });

    return NextResponse.json({ organization: updated });

  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update organization' }, { status: 500 });
  }
}

// DELETE Organization
export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const orgId = params.id;

    // Permissions: Global Admin OR Org Owner
    const isGlobalAdmin = session.user.role === 'admin';
    let canDelete = isGlobalAdmin;

    if (!canDelete) {
        const membership = await prisma.organizationMember.findUnique({
             where: { userId_organizationId: { userId: session.user.id, organizationId: orgId } }
        });
        if (membership && membership.role === 'owner') canDelete = true;
    }

    if (!canDelete) return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });

    await prisma.organization.delete({ where: { id: orgId } });

    return NextResponse.json({ success: true });

  } catch (error: any) {
     console.error('Delete Org Error:', error);
    return NextResponse.json({ error: 'Failed to delete organization' }, { status: 500 });
  }
}
