import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
// import { PrismaClient } from '@prisma/client'; // Removed

// const prisma = new PrismaClient(); // Removed

export async function POST(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const orgId = params.id;
    const { email, role } = await req.json();

    // Check permissions (Only Admin/Owner can add)
    const currentUserMember = await prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
            userId: session.user.id,
            organizationId: orgId
        }
      }
    });

    if (!currentUserMember || !['owner', 'admin'].includes(currentUserMember.role)) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Find User
    const targetUser = await prisma.user.findUnique({ where: { email } });
    
    // IF USER EXISTS -> Add Immediately
    if (targetUser) {
        // Check if already member
        const existing = await prisma.organizationMember.findUnique({
            where: {
                userId_organizationId: {
                    userId: targetUser.id,
                    organizationId: orgId
                }
            }
        });

        if (existing) {
            return NextResponse.json({ error: 'User is already a member' }, { status: 409 });
        }

        // Add Member
        const membership = await prisma.organizationMember.create({
            data: {
                userId: targetUser.id,
                organizationId: orgId,
                role: role || 'viewer'
            },
            include: { user: { select: { id: true, name: true, email: true, image: true } } }
        });

        // Send Email (Welcome)
        const currentUserName = session.user.name || session.user.email || 'Admin';
        // TODO: Send Welcome Email

        return NextResponse.json({ membership });
    }

    // IF USER DOES NOT EXIST -> Create Invite
    const { nanoid } = await import('nanoid');
    const token = nanoid(32);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    // DEBUG LOG
    console.log('Prisma Models:', Object.keys(prisma));

    await prisma.organizationInvite.create({
        data: {
            email,
            token,
            role: role || 'viewer',
            organizationId: orgId,
            expiresAt
        }
    });

    // Send Invite Email
    const org = await prisma.organization.findUnique({ where: { id: orgId } });
    const currentUserName = session.user.name || session.user.email || 'Admin';
    const inviteLink = `${process.env.NEXTAUTH_URL}/api/auth/signin?email=${encodeURIComponent(email)}`; // Direct them to Sign In/Up

    // Use our helper
    const { sendInvitationEmail } = await import('@/lib/email');
    await sendInvitationEmail(email, org?.name || 'Organization', currentUserName, inviteLink);

    return NextResponse.json({ invited: true, message: 'Invitation sent to ' + email });

  } catch (error: any) {
    console.error('Error adding member:', error);
    return NextResponse.json({ error: error.message || 'Failed to add member' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const orgId = params.id;
    const { memberId } = await req.json(); // Body must contain memberId to remove

    if (!memberId) return NextResponse.json({ error: 'Member ID required' }, { status: 400 });

    // Permissions: Global Admin OR Org Owner
    const isGlobalAdmin = session.user.role === 'admin';
    let canRemove = isGlobalAdmin;

    if (!isGlobalAdmin) {
        const currentUserMember = await prisma.organizationMember.findUnique({
            where: {
                userId_organizationId: {
                    userId: session.user.id,
                    organizationId: orgId
                }
            }
        });
        if (currentUserMember && currentUserMember.role === 'owner') {
            canRemove = true;
        }
    }

    if (!canRemove) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Verify target member belongs to org
    const targetMember = await prisma.organizationMember.findUnique({
        where: { id: memberId }
    });

    if (!targetMember || targetMember.organizationId !== orgId) {
        return NextResponse.json({ error: 'Member not found in this organization' }, { status: 404 });
    }

    await prisma.organizationMember.delete({
        where: { id: memberId }
    });

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error('Error removing member:', error);
    return NextResponse.json({ error: error.message || 'Failed to remove member' }, { status: 500 });
  }
}
