import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * POST /api/templates/apply
 * Apply a template to a user's subscription
 * 
 * Body:
 * - templateId: ID of the template to apply
 * - subscriptionId: ID of the subscription to apply to
 * - customConfig: Optional custom configuration overrides
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { templateId, subscriptionId, customConfig } = body;

    // Validate required fields
    if (!templateId || !subscriptionId) {
      return NextResponse.json(
        { error: 'Template ID and Subscription ID are required' },
        { status: 400 }
      );
    }

    // Verify template exists and is active
    const template = await prisma.recommendationTemplate.findUnique({
      where: { id: templateId },
    });

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    if (!template.isActive) {
      return NextResponse.json(
        { error: 'Template is not active' },
        { status: 400 }
      );
    }

    // Verify user has access to the subscription
    const subscription = await prisma.subscription.findFirst({
      where: {
        id: subscriptionId,
        OR: [
          { ownerId: session.user.id },
          {
            access: {
              some: {
                userId: session.user.id,
                role: { in: ['owner', 'admin'] },
              },
            },
          },
        ],
      },
    });

    if (!subscription) {
      return NextResponse.json(
        { error: 'Subscription not found or access denied' },
        { status: 404 }
      );
    }

    // Check if template is already applied
    const existingUserTemplate = await prisma.userTemplate.findUnique({
      where: {
        userId_subscriptionId_templateId: {
          userId: session.user.id,
          subscriptionId,
          templateId,
        },
      },
    });

    if (existingUserTemplate && existingUserTemplate.status === 'active') {
      return NextResponse.json(
        { error: 'Template is already applied to this subscription' },
        { status: 409 }
      );
    }

    // Apply the template
    const userTemplate = await prisma.userTemplate.upsert({
      where: {
        userId_subscriptionId_templateId: {
          userId: session.user.id,
          subscriptionId,
          templateId,
        },
      },
      update: {
        status: 'active',
        customConfig,
        appliedAt: new Date(),
      },
      create: {
        userId: session.user.id,
        subscriptionId,
        templateId,
        customConfig,
        status: 'active',
      },
      include: {
        template: true,
      },
    });

    // Increment template usage count
    await prisma.recommendationTemplate.update({
      where: { id: templateId },
      data: {
        usageCount: { increment: 1 },
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        subscriptionId,
        action: 'template_applied',
        resourceType: 'template',
        resourceId: templateId,
        details: {
          templateName: template.name,
          category: template.category,
          hasCustomConfig: !!customConfig,
        },
        success: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: userTemplate,
      message: `Template "${template.name}" applied successfully`,
    });
  } catch (error) {
    console.error('Error applying template:', error);
    return NextResponse.json(
      { error: 'Failed to apply template' },
      { status: 500 }
    );
  }
}
