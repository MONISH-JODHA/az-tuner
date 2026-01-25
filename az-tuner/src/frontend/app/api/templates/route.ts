import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * GET /api/templates
 * List all available recommendation templates
 * 
 * Query params:
 * - category: Filter by category (optional)
 * - isPremium: Filter by premium status (optional)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const isPremiumParam = searchParams.get('isPremium');

    // Build filter conditions
    const where: any = {
      isActive: true,
    };

    if (category) {
      where.category = category;
    }

    if (isPremiumParam !== null) {
      where.isPremium = isPremiumParam === 'true';
    }

    // Fetch templates
    const templates = await prisma.recommendationTemplate.findMany({
      where,
      orderBy: [
        { category: 'asc' },
        { usageCount: 'desc' },
      ],
      select: {
        id: true,
        name: true,
        description: true,
        category: true,
        targetScope: true,
        icon: true,
        isPremium: true,
        usageCount: true,
        averageTimeSaved: true,
        estimatedImpact: true,
        tags: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Get user's applied templates for marking
    const userTemplates = await prisma.userTemplate.findMany({
      where: {
        userId: session.user.id,
        status: 'active',
      },
      select: {
        templateId: true,
        subscriptionId: true,
        appliedAt: true,
      },
    });

    // Enhance templates with user-specific data
    const enhancedTemplates = templates.map((template) => {
      const userApplied = userTemplates.filter((ut) => ut.templateId === template.id);
      return {
        ...template,
        isApplied: userApplied.length > 0,
        appliedCount: userApplied.length,
        appliedSubscriptions: userApplied.map((ut) => ut.subscriptionId),
      };
    });

    return NextResponse.json({
      templates: enhancedTemplates,
      total: templates.length,
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}
