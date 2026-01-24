import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// POST /api/subscriptions/[id]/scan - Trigger a manual scan for a subscription
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const subscriptionId = params.id;
    const userEmail = session.user.email;
    const userRole = session.user.role || 'user';

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: userEmail! },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch the subscription
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        access: true,
      },
    });

    if (!subscription) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      );
    }

    // Check if user has access
    const hasAccess =
      userRole === 'admin' ||
      subscription.access.some((access: any) => access.userId === user.id);

    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    // Check if subscription is active
    if (subscription.status !== 'active') {
      return NextResponse.json(
        { error: 'Cannot scan inactive subscription' },
        { status: 400 }
      );
    }

    // Check last scan time to prevent too frequent scans
    const lastScan = await prisma.scanHistory.findFirst({
      where: { subscriptionId },
      orderBy: { scannedAt: 'desc' },
    });

    if (lastScan) {
      const timeSinceLastScan = Date.now() - lastScan.scannedAt.getTime();
      const minScanInterval = 5 * 60 * 1000; // 5 minutes

      if (timeSinceLastScan < minScanInterval) {
        return NextResponse.json(
          {
            error: 'Please wait before scanning again',
            nextScanAvailable: new Date(lastScan.scannedAt.getTime() + minScanInterval),
          },
          { status: 429 }
        );
      }
    }

    // Create a scan history record with pending status
    const scanRecord = await prisma.scanHistory.create({
      data: {
        subscriptionId,
        status: 'pending',
        scannedAt: new Date(),
      },
    });

    // Log the scan trigger
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'scan_triggered',
        resourceType: 'subscription',
        resourceId: subscriptionId,
        details: `Triggered manual scan for ${subscription.azureSubscriptionName}`,
      },
    });

    // Initiate the Azure scan in the background
    // In production, this should be queued to a background job processor
    performAzureScan(subscription, scanRecord.id).catch(error => {
      console.error('Background scan failed:', error);
    });

    return NextResponse.json({
      message: 'Scan initiated successfully',
      scanId: scanRecord.id,
      status: 'pending',
    }, { status: 202 });

  } catch (error) {
    console.error('Error triggering scan:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Perform the actual Azure scan in the background
 * In production, this would be a separate background job/worker
 */
async function performAzureScan(subscription: any, scanId: string) {
  const { scanSubscription } = await import('@/lib/azure');
  
  const startTime = Date.now();

  try {
    // Update scan status to running
    await prisma.scanHistory.update({
      where: { id: scanId },
      data: { status: 'running' },
    });

    // Perform the scan
    const scanResult = await scanSubscription({
      tenantId: subscription.tenantId,
      clientId: subscription.clientId!,
      clientSecret: subscription.clientSecret!,
      subscriptionId: subscription.azureSubscriptionId,
    });

    if (scanResult.error) {
      throw new Error(scanResult.error);
    }

    // Store recommendations in the database
    const recommendations = scanResult.recommendations.map(rec => ({
      subscriptionId: subscription.id,
      resourceId: rec.resourceId,
      resourceName: rec.resourceName,
      resourceType: rec.resourceType,
      resourceGroup: rec.resourceGroup,
      region: rec.region,
      recommendation: rec.recommendation,
      description: rec.description,
      category: rec.category,
      risk: rec.risk,
      estimatedMonthlySavings: rec.estimatedMonthlySavings,
      estimatedAnnualSavings: rec.estimatedAnnualSavings,
      status: 'active',
      scanId,
    }));

    if (recommendations.length > 0) {
      await prisma.recommendation.createMany({
        data: recommendations,
      });
    }

    // Calculate total potential savings
    const totalPotentialSavings = scanResult.recommendations.reduce(
      (sum, rec) => sum + (rec.estimatedMonthlySavings || 0),
      0
    );

    // Update scan history with completion status
    const durationSeconds = Math.floor((Date.now() - startTime) / 1000);
    await prisma.scanHistory.update({
      where: { id: scanId },
      data: {
        status: 'completed',
        resourcesScanned: scanResult.resourcesScanned,
        recommendationsFound: scanResult.recommendations.length,
        totalPotentialSavings: totalPotentialSavings.toString(),
        completedAt: new Date(),
        durationSeconds,
      },
    });

    console.log(`Scan completed successfully: ${scanResult.resourcesScanned} resources scanned, ${scanResult.recommendations.length} recommendations found`);
  } catch (error: any) {
    console.error('Scan failed:', error);

    // Update scan history with error
    await prisma.scanHistory.update({
      where: { id: scanId },
      data: {
        status: 'failed',
        errorMessage: error.message,
        completedAt: new Date(),
        durationSeconds: Math.floor((Date.now() - startTime) / 1000),
      },
    });
  }
}
