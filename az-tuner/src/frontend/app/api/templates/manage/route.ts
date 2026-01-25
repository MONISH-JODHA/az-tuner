
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, description, category, config, isPublic } = await req.json();

    if (!name || !config) {
        return NextResponse.json({ error: 'Name and Config are required' }, { status: 400 });
    }

    const user = await (prisma as any).user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const template = await (prisma as any).recommendationTemplate.create({
      data: {
        name,
        description,
        category: category || 'cost_optimization',
        config: typeof config === 'string' ? config : JSON.stringify(config),
        isPublic: isPublic || false,
        isSystem: false,
        authorId: user.id,
        tags: 'custom',
        estimatedImpact: 'Medium'
      }
    });

    return NextResponse.json({ success: true, template });
  } catch (error: any) {
    console.error('Error creating template:', error);
    return NextResponse.json({ error: `Failed to create: ${error.message}` }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
    try {
      const session = await getServerSession(authOptions);
      if (!session || !session.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
  
      const { id, name, description, category, config, isPublic } = await req.json();
  
      const user = await (prisma as any).user.findUnique({ where: { email: session.user.email } });
      if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

      const existing = await (prisma as any).recommendationTemplate.findUnique({ where: { id } });
      if (!existing) return NextResponse.json({ error: 'Template not found' }, { status: 404 });

      if (existing.authorId !== user.id) {
          return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
  
      const template = await (prisma as any).recommendationTemplate.update({
        where: { id },
        data: {
          name,
          description,
          category,
          config: typeof config === 'string' ? config : JSON.stringify(config),
          isPublic
        }
      });
  
      return NextResponse.json({ success: true, template });
    } catch (error: any) {
      console.error('Error updating template:', error);
      return NextResponse.json({ error: `Failed to update: ${error.message}` }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
      const session = await getServerSession(authOptions);
      if (!session || !session.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
  
      const { searchParams } = new URL(req.url);
      const id = searchParams.get('id');
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
  
      const user = await (prisma as any).user.findUnique({ where: { email: session.user.email } });
      if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

      const existing = await (prisma as any).recommendationTemplate.findUnique({ where: { id } });
      if (!existing) return NextResponse.json({ error: 'Template not found' }, { status: 404 });

      if (existing.authorId !== user.id) {
          return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
  
      await (prisma as any).recommendationTemplate.delete({ where: { id } });
  
      return NextResponse.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting template:', error);
      return NextResponse.json({ error: `Failed to delete: ${error.message}` }, { status: 500 });
    }
}
