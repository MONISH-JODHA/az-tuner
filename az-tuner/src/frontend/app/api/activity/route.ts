import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';

// Force dynamic since we read DB
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const session = await getServerSession();
    // Assuming user is authenticated, otherwise return empty or public events (if any)
    // For now, return all events for demo.

    // 1. Fetch Audit Logs
    const auditLogs = await prisma.auditLog.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' },
      include: { user: true }
    });

    // 2. Fetch Scan History
    const scans = await prisma.scanHistory.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
    });
    
    // 3. Combine and Format
    const activities = [
        ...auditLogs.map(log => ({
            id: log.id,
            type: mapActionToType(log.action),
            title: log.action,
            description: log.resourceName || log.errorMessage || 'System event',
            timestamp: log.createdAt,
            icon: mapActionToIcon(log.action),
            color: mapActionToColor(log.action),
        })),
        ...scans.map(scan => ({
            id: scan.id,
            type: 'scan',
            title: 'Resource Scan ' + scan.status,
            description: `Found ${scan.recommendationsFound} recommendations.`,
            timestamp: scan.createdAt,
            icon: 'refresh',
            color: 'blue',
        }))
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
     .slice(0, 20);

    // Seed dummy data if empty (for "Real Data" feel initially)
    if (activities.length === 0) {
        return NextResponse.json([
            {
                id: 'init-1',
                type: 'system',
                title: 'System Initialized',
                description: 'CloudKeeper Tuner is ready.',
                timestamp: new Date().toISOString(),
                icon: 'check',
                color: 'green'
            }
        ]);
    }

    return NextResponse.json(activities);
  } catch (error) {
    console.error('Activity fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch activity' }, { status: 500 });
  }
}

function mapActionToType(action: string) {
    if (action.includes('delete') || action.includes('resize')) return 'optimization';
    if (action.includes('alert')) return 'alert';
    if (action.includes('user')) return 'team';
    return 'system';
}

function mapActionToIcon(action: string) {
    if (action.includes('delete') || action.includes('resize')) return 'down';
    if (action.includes('alert')) return 'alert';
    if (action.includes('user')) return 'users';
    return 'activity';
}

function mapActionToColor(action: string) {
    if (action.includes('delete') || action.includes('resize')) return 'green';
    if (action.includes('alert')) return 'amber';
    if (action.includes('user')) return 'purple';
    return 'slate';
}
