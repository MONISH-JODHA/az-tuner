import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth'; // Ensure this path is correct
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/organizations
// List organizations the user belongs to
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check Global Admin
    const isGlobalAdmin = session.user.role === 'admin';

    if (isGlobalAdmin) {
        // Admin sees ALL organizations
        const allOrgs = await prisma.organization.findMany({
            include: {
                members: {
                    where: { role: 'owner' }, // Optional: show owner info
                    take: 1
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        
        // Map to same format. For admin, role is special or 'admin'
        const organizations = allOrgs.map(org => ({
            ...org,
            role: 'System Admin',
            joinedAt: org.createdAt // or now
        }));
        
        return NextResponse.json({ organizations });
    }

    // Regular User: See memberships
    const memberships = await prisma.organizationMember.findMany({
      where: { userId: session.user.id },
      include: {
        organization: true
      }
    });

    const organizations = memberships.map(m => ({
      ...m.organization,
      role: m.role,
      joinedAt: m.createdAt
    }));

    return NextResponse.json({ organizations });
  } catch (error) {
    console.error('Error fetching orgs:', error);
    return NextResponse.json({ error: 'Failed to fetch organizations' }, { status: 500 });
  }
}

// POST /api/organizations
// Create a new organization
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, slug } = await req.json();

    if (!name || !slug) {
        return NextResponse.json({ error: 'Name and Slug are required' }, { status: 400 });
    }

    // Check slug uniqueness
    const existing = await prisma.organization.findUnique({
        where: { slug }
    });
    if (existing) {
        return NextResponse.json({ error: 'Organization slug already exists' }, { status: 409 });
    }

    // Transaction: Create Org + Add Member
    const org = await prisma.$transaction(async (tx) => {
        const newOrg = await tx.organization.create({
            data: {
                name,
                slug,
                // logoUrl optional
            }
        });

        await tx.organizationMember.create({
            data: {
                userId: session.user.id,
                organizationId: newOrg.id,
                role: 'owner'
            }
        });

        return newOrg;
    });

    return NextResponse.json({ organization: org }, { status: 201 });

  } catch (error: any) {
    console.error('Error creating org:', error);
    return NextResponse.json({ error: error.message || 'Failed to create organization' }, { status: 500 });
  }
}
