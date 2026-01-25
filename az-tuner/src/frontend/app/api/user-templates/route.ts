import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * GET /api/user-templates
 * Get all templates applied by the current user
 * 
 * Query params:
 * - subscriptionId: Filter by subscription (optional)
 * - status: Filter by status (optional)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const subscriptionId = searchParams.get('subscriptionId');
    const status = searchParams.get('status');

    // Build filter conditions
    const where: any = {
      userId: session.user.id,
    };

    if (subscriptionId) {
      where.subscriptionId = subscriptionId;
    }

    if (status) {
      where.status = status;
    }

    // Fetch user templates
    const userTemplates = await prisma.userTemplate.findMany({
      where,
      include: {
        template: {
          select: {
            id: true,
            name: true,
            description: true,
            category: true,
            icon: true,
            estimatedImpact: true,
            tags: true,
          },
        },
        subscription: {
          select: {
            id: true,
            subscriptionName: true,
            subscriptionId: true,
          },
        },
      },
      orderBy: {
        appliedAt: 'desc',
      },
    });

    return NextResponse.json({
      userTemplates,
      total: userTemplates.length,
    });
  } catch (error) {
    console.error('Error fetching user templates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user templates' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/user-templates
 * Remove a template from a subscription
 * 
 * Body:
 * - userTemplateId: ID of the user template to remove
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { userTemplateId } = body;

    if (!userTemplateId) {
      return NextResponse.json(
        { error: 'User template ID is required' },
        { status: 400 }
      );
    }

    // Verify ownership
    const userTemplate = await prisma.userTemplate.findUnique({
      where: { id: userTemplateId },
      include: {
        template: true,
      },
    });

    if (!userTemplate) {
      return NextResponse.json(
        { error: 'Template application not found' },
        { status: 404 }
      );
    }

    if (userTemplate.userId !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Deactivate the template (soft delete)
    await prisma.userTemplate.update({
      where: { id: userTemplateId },
      data: {
        status: 'inactive',
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        subscriptionId: userTemplate.subscriptionId,
        action: 'template_removed',
        resourceType: 'template',
        resourceId: userTemplate.templateId,
        details: {
          templateName: userTemplate.template.name,
          category: userTemplate.template.category,
        },
        success: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Template removed successfully',
    });
  } catch (error) {
    console.error('Error removing template:', error);
    return NextResponse.json(
      { error: 'Failed to remove template' },
      { status: 500 }
    );
  }
}
