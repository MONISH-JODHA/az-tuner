// Automated subscription scanning scheduler

import cron from 'node-cron';
import { prisma } from './prisma';
import { scanSubscription } from './azure';

let isSchedulerRunning = false;

/**
 * Initialize the automated scanning scheduler
 */
export function initializeScheduler() {
  if (isSchedulerRunning) {
    console.log('Scheduler already running');
    return;
  }

  const schedule = process.env.SCAN_SCHEDULE || '0 2 * * *'; // Default: 2 AM daily

  console.log(`Initializing scan scheduler with schedule: ${schedule}`);

  cron.schedule(schedule, async () => {
    console.log('Starting automated subscription scan...');
    await scanAllActiveSubscriptions();
  });

  isSchedulerRunning = true;
  console.log('Scheduler initialized successfully');
}

/**
 * Scan all active subscriptions
 */
export async function scanAllActiveSubscriptions() {
  try {
    // Get all active subscriptions
    const subscriptions = await prisma.subscription.findMany({
      where: { status: 'active' },
      select: {
        id: true,
        azureSubscriptionId: true,
        azureSubscriptionName: true,
        tenantId: true,
        clientId: true,
        clientSecret: true,
        ownerId: true,
      },
    });

    console.log(`Found ${subscriptions.length} active subscriptions to scan`);

    const maxConcurrent = parseInt(process.env.MAX_CONCURRENT_SCANS || '3');
    const results = {
      successful: 0,
      failed: 0,
      total: subscriptions.length,
    };

    // Process subscriptions in batches
    for (let i = 0; i < subscriptions.length; i += maxConcurrent) {
      const batch = subscriptions.slice(i, i + maxConcurrent);
      
      await Promise.all(
        batch.map(async (subscription) => {
          try {
            await performSubscriptionScan(subscription);
            results.successful++;
          } catch (error) {
            console.error(`Failed to scan subscription ${subscription.id}:`, error);
            results.failed++;
          }
        })
      );
    }

    console.log(`Scan complete: ${results.successful} successful, ${results.failed} failed out of ${results.total} total`);
    
    // Log the automated scan result
    await prisma.auditLog.create({
      data: {
        action: 'automated_scan_completed',
        details: `Scanned ${results.total} subscriptions: ${results.successful} successful, ${results.failed} failed`,
      },
    });

    return results;
  } catch (error) {
    console.error('Error in automated scan:', error);
    throw error;
  }
}

/**
 * Perform scan for a single subscription
 */
async function performSubscriptionScan(subscription: any) {
  const startTime = Date.now();

  // Create scan history record
  const scanRecord = await prisma.scanHistory.create({
    data: {
      subscriptionId: subscription.id,
      status: 'running',
      scannedAt: new Date(),
    },
  });

  try {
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

    // Store recommendations
    const recommendations = scanResult.recommendations.map((rec) => ({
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
      scanId: scanRecord.id,
    }));

    if (recommendations.length > 0) {
      await prisma.recommendation.createMany({
        data: recommendations,
      });
    }

    // Calculate savings
    const totalSavings = scanResult.recommendations.reduce(
      (sum, rec) => sum + (rec.estimatedMonthlySavings || 0),
      0
    );

    // Update scan history
    const durationSeconds = Math.floor((Date.now() - startTime) / 1000);
    await prisma.scanHistory.update({
      where: { id: scanRecord.id },
      data: {
        status: 'completed',
        resourcesScanned: scanResult.resourcesScanned,
        recommendationsFound: scanResult.recommendations.length,
        totalPotentialSavings: totalSavings.toString(),
        completedAt: new Date(),
        durationSeconds,
      },
    });

    console.log(
      `Scan completed for ${subscription.azureSubscriptionName}: ${scanResult.resourcesScanned} resources, ${scanResult.recommendations.length} recommendations`
    );
  } catch (error: any) {
    console.error(`Scan failed for ${subscription.azureSubscriptionName}:`, error);

    // Update scan history with error
    await prisma.scanHistory.update({
      where: { id: scanRecord.id },
      data: {
        status: 'failed',
        errorMessage: error.message,
        completedAt: new Date(),
        durationSeconds: Math.floor((Date.now() - startTime) / 1000),
      },
    });

    throw error;
  }
}

/**
 * Manually trigger a scan for all subscriptions (for testing)
 */
export async function triggerManualScan() {
  console.log('Manually triggering scan for all subscriptions...');
  return await scanAllActiveSubscriptions();
}
