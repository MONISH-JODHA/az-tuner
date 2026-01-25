import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const DEFAULT_TEMPLATES = [
  {
    name: 'Right-size Virtual Machines',
    description: 'Identify and resize VMs that are underutilized based on CPU and Memory usage.',
    category: 'cost_optimization',
    targetScope: 'subscription',
    estimatedImpact: 'High',
    tags: 'compute,cost,vm',
    config: JSON.stringify({ threshold: 20, period: '7d' }),
    icon: 'server',
    isPremium: false,
    usageCount: 124,
    isSystem: true,
    isPublic: true
  },
  {
    name: 'Delete Unattached Disks',
    description: 'Remove managed disks that are not attached to any VM.',
    category: 'cost_optimization',
    targetScope: 'subscription',
    estimatedImpact: 'Medium',
    tags: 'storage,cost,disk',
    config: JSON.stringify({ age: '30d' }),
    icon: 'database',
    isPremium: false,
    usageCount: 89,
    isSystem: true,
    isPublic: true
  },
  {
    name: 'Enable Storage Soft Delete',
    description: 'Protect data from accidental deletion by enabling soft delete.',
    category: 'security_hardening',
    targetScope: 'resource_group',
    estimatedImpact: 'Medium',
    tags: 'storage,security',
    config: JSON.stringify({ retention: '7d' }),
    icon: 'shield',
    isPremium: true,
    usageCount: 45,
    isSystem: true,
    isPublic: true
  },
  {
    name: 'Enforce SSL for App Services',
    description: 'Ensure that Web Apps require SSL/TLS.',
    category: 'security_hardening',
    targetScope: 'current',
    estimatedImpact: 'High',
    tags: 'web,security',
    config: JSON.stringify({ minTls: '1.2' }),
    icon: 'lock',
    isPremium: true,
    usageCount: 67,
    isSystem: true,
    isPublic: true
  },
  {
    name: 'Tagging Compliance',
    description: 'Ensure all resources have required tags (CostCenter, Owner).',
    category: 'compliance',
    targetScope: 'subscription',
    estimatedImpact: 'Low',
    tags: 'governance,tags',
    config: JSON.stringify({ required: ['CostCenter', 'Owner'] }),
    icon: 'tag',
    isPremium: false,
    usageCount: 203,
    isSystem: true,
    isPublic: true
  }
];

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const isPremiumParam = searchParams.get('isPremium');
    const userId = (session.user as any).id;

    // Fix Seed: Ensure defaults exist with correct isSystem/isPublic flags
    // (This is a dev environment auto-fix)
    for (const t of DEFAULT_TEMPLATES) {
        const existing = await (prisma as any).recommendationTemplate.findFirst({
            where: { name: t.name }
        });
        
        if (existing) {
             // Use updateMany for safety if multiple exist, but findFirst is fine
             // Only update if needed (e.g. isSystem is false)
             if (!existing.isSystem || !existing.isPublic) {
                 await (prisma as any).recommendationTemplate.update({
                     where: { id: existing.id },
                     data: { isSystem: true, isPublic: true }
                 });
             }
        } else {
             await (prisma as any).recommendationTemplate.create({ data: t });
        }
    }

    // Build filter conditions
    const where: any = {
      isActive: true,
      OR: [
          { isPublic: true },
          { authorId: userId }
      ]
    };

    if (category) {
      where.category = category;
    }

    if (isPremiumParam !== null) {
      where.isPremium = isPremiumParam === 'true';
    }

    // Fetch templates
    const templates = await (prisma as any).recommendationTemplate.findMany({
      where,
      orderBy: [
        { isSystem: 'desc' },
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
        isSystem: true,
        isPublic: true,
        authorId: true,
        config: true // Added config just in case needed for edit
      },
    });

    // Get user's applied templates for marking
    const userTemplates = await (prisma as any).userTemplate.findMany({
      where: {
        userId: userId,
        status: 'active',
      },
      select: {
        templateId: true,
        subscriptionId: true,
        appliedAt: true,
        customConfig: true,
      },
    });

    // Enhance templates with user-specific data
    const enhancedTemplates = templates.map((template: any) => {
      const userApplied = userTemplates.filter((ut: any) => ut.templateId === template.id);
      return {
        ...template,
        tags: typeof template.tags === 'string' ? (template.tags as string).split(',') : (template.tags || []),
        isApplied: userApplied.length > 0,
        appliedCount: userApplied.length,
        appliedSubscriptions: userApplied.map((ut: any) => ut.subscriptionId),
        isOwned: template.authorId === userId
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
