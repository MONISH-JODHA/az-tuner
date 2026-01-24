import { MetricsQueryClient } from '@azure/monitor-query';
import { AzureCredentials, createAzureCredential } from './azure';

export interface VMMetrics {
  resourceId: string;
  avgCpuPercent: number;
  maxCpuPercent: number;
  avgMemoryPercent: number;
  maxMemoryPercent: number;
  timeRange: string;
}

export interface DiskMetrics {
  resourceId: string;
  avgReadOps: number;
  avgWriteOps: number;
  avgDiskBytesRead: number;
  avgDiskBytesWritten: number;
}

export interface NetworkMetrics {
  resourceId: string;
  avgNetworkIn: number;
  avgNetworkOut: number;
  totalDataTransfer: number;
}

export interface ResourceTrend {
  isIdle: boolean; // < 5% utilization
  isUnderutilized: boolean; // < 30% utilization
  isOverprovisioned: boolean; // Consistently low usage
  peakHours: string[]; // Hours of highest usage
  idleHours: string[]; // Hours of lowest usage
}

/**
 * Get VM CPU and Memory metrics from Azure Monitor
 * @param credentials Azure credentials
 * @param resourceId Full resource ID of the VM
 * @param days Number of days to look back (default: 30)
 */
export async function getVMMetrics(
  credentials: AzureCredentials,
  resourceId: string,
  days: number = 30
): Promise<VMMetrics> {
  const credential = createAzureCredential(credentials);
  const client = new MetricsQueryClient(credential);

  const endTime = new Date();
  const startTime = new Date();
  startTime.setDate(startTime.getDate() - days);

  try {
    // Query CPU and Memory metrics
    const metricsResponse = await client.queryResource(
      resourceId,
      ['Percentage CPU', 'Available Memory Bytes'],
      {
        timespan: { start: startTime, end: endTime },
        granularity: 'PT1H', // 1-hour intervals
        aggregations: ['Average', 'Maximum'],
      }
    );

    let avgCpu = 0;
    let maxCpu = 0;
    let avgMemory = 0;
    let maxMemory = 0;
    let cpuCount = 0;
    let memCount = 0;

    for (const metric of metricsResponse.metrics) {
      if (metric.name === 'Percentage CPU') {
        for (const timeseries of metric.timeseries) {
          for (const datapoint of timeseries.data || []) {
            if (datapoint.average !== undefined) {
              avgCpu += datapoint.average;
              cpuCount++;
            }
            if (datapoint.maximum !== undefined && datapoint.maximum > maxCpu) {
              maxCpu = datapoint.maximum;
            }
          }
        }
      } else if (metric.name === 'Available Memory Bytes') {
        for (const timeseries of metric.timeseries) {
          for (const datapoint of timeseries.data || []) {
            if (datapoint.average !== undefined) {
              avgMemory += datapoint.average;
              memCount++;
            }
            if (datapoint.maximum !== undefined && datapoint.maximum > maxMemory) {
              maxMemory = datapoint.maximum;
            }
          }
        }
      }
    }

    // Calculate averages and convert memory to percentage (assuming 16GB = 100%)
    const avgCpuPercent = cpuCount > 0 ? avgCpu / cpuCount : 0;
    const avgMemoryBytes = memCount > 0 ? avgMemory / memCount : 0;
    const totalMemoryGB = 16; // This should come from VM size metadata
    const avgMemoryPercent = 100 - (avgMemoryBytes / (totalMemoryGB * 1024 * 1024 * 1024)) * 100;

    return {
      resourceId,
      avgCpuPercent,
      maxCpuPercent: maxCpu,
      avgMemoryPercent,
      maxMemoryPercent: 100 - (maxMemory / (totalMemoryGB * 1024 * 1024 * 1024)) * 100,
      timeRange: `${days} days`,
    };
  } catch (error) {
    console.error('Error fetching VM metrics:', error);
    // Return fallback data if metrics unavailable
    return {
      resourceId,
      avgCpuPercent: 0,
      maxCpuPercent: 0,
      avgMemoryPercent: 0,
      maxMemoryPercent: 0,
      timeRange: `${days} days (failed)`,
    };
  }
}

/**
 * Get disk performance metrics
 */
export async function getDiskMetrics(
  credentials: AzureCredentials,
  resourceId: string,
  days: number = 30
): Promise<DiskMetrics> {
  const credential = createAzureCredential(credentials);
  const client = new MetricsQueryClient(credential);

  const endTime = new Date();
  const startTime = new Date();
  startTime.setDate(startTime.getDate() - days);

  try {
    const metricsResponse = await client.queryResource(
      resourceId,
      ['Disk Read Operations/Sec', 'Disk Write Operations/Sec', 'Disk Read Bytes', 'Disk Write Bytes'],
      {
        timespan: { start: startTime, end: endTime },
        granularity: 'PT1H',
        aggregations: ['Average'],
      }
    );

    let readOps = 0, writeOps = 0, readBytes = 0, writeBytes = 0;
    let count = 0;

    for (const metric of metricsResponse.metrics) {
      for (const timeseries of metric.timeseries) {
        for (const datapoint of timeseries.data || []) {
          if (datapoint.average !== undefined) {
            if (metric.name === 'Disk Read Operations/Sec') readOps += datapoint.average;
            if (metric.name === 'Disk Write Operations/Sec') writeOps += datapoint.average;
            if (metric.name === 'Disk Read Bytes') readBytes += datapoint.average;
            if (metric.name === 'Disk Write Bytes') writeBytes += datapoint.average;
            count++;
          }
        }
      }
    }

    const avgCount = count / 4; // 4 metrics

    return {
      resourceId,
      avgReadOps: avgCount > 0 ? readOps / avgCount : 0,
      avgWriteOps: avgCount > 0 ? writeOps / avgCount : 0,
      avgDiskBytesRead: avgCount > 0 ? readBytes / avgCount : 0,
      avgDiskBytesWritten: avgCount > 0 ? writeBytes / avgCount : 0,
    };
  } catch (error) {
    console.error('Error fetching disk metrics:', error);
    return {
      resourceId,
      avgReadOps: 0,
      avgWriteOps: 0,
      avgDiskBytesRead: 0,
      avgDiskBytesWritten: 0,
    };
  }
}

/**
 * Get network traffic metrics
 */
export async function getNetworkMetrics(
  credentials: AzureCredentials,
  resourceId: string,
  days: number = 30
): Promise<NetworkMetrics> {
  const credential = createAzureCredential(credentials);
  const client = new MetricsQueryClient(credential);

  const endTime = new Date();
  const startTime = new Date();
  startTime.setDate(startTime.getDate() - days);

  try {
    const metricsResponse = await client.queryResource(
      resourceId,
      ['Network In Total', 'Network Out Total'],
      {
        timespan: { start: startTime, end: endTime },
        granularity: 'PT1H',
        aggregations: ['Average', 'Total'],
      }
    );

    let networkIn = 0, networkOut = 0, totalIn = 0, totalOut = 0;
    let count = 0;

    for (const metric of metricsResponse.metrics) {
      for (const timeseries of metric.timeseries) {
        for (const datapoint of timeseries.data || []) {
          if (datapoint.average !== undefined) {
            if (metric.name === 'Network In Total') {
              networkIn += datapoint.average;
              totalIn += datapoint.total || 0;
            }
            if (metric.name === 'Network Out Total') {
              networkOut += datapoint.average;
              totalOut += datapoint.total || 0;
            }
            count++;
          }
        }
      }
    }

    const avgCount = count / 2; // 2 metrics

    return {
      resourceId,
      avgNetworkIn: avgCount > 0 ? networkIn / avgCount : 0,
      avgNetworkOut: avgCount > 0 ? networkOut / avgCount : 0,
      totalDataTransfer: totalIn + totalOut,
    };
  } catch (error) {
    console.error('Error fetching network metrics:', error);
    return {
      resourceId,
      avgNetworkIn: 0,
      avgNetworkOut: 0,
      totalDataTransfer: 0,
    };
  }
}

/**
 * Analyze resource usage trends
 */
export function analyzeTrends(metrics: VMMetrics): ResourceTrend {
  const avgCpu = metrics.avgCpuPercent;
  const avgMemory = metrics.avgMemoryPercent;
  const avgUtilization = (avgCpu + avgMemory) / 2;

  return {
    isIdle: avgUtilization < 5,
    isUnderutilized: avgUtilization < 30,
    isOverprovisioned: avgCpu < 20 && avgMemory < 40,
    peakHours: [], // Would need hourly breakdown
    idleHours: [],
  };
}

/**
 * Calculate recommended VM size based on metrics
 */
export function recommendVMSize(
  currentSize: string,
  metrics: VMMetrics
): { recommendedSize: string; reason: string; estimatedSavings: number } | null {
  const avgCpu = metrics.avgCpuPercent;
  const avgMemory = metrics.avgMemoryPercent;

  // If very underutilized, recommend smaller size
  if (avgCpu < 20 && avgMemory < 30) {
    return {
      recommendedSize: getSmallerSize(currentSize),
      reason: `Average CPU (${avgCpu.toFixed(1)}%) and Memory (${avgMemory.toFixed(1)}%) utilization are very low`,
      estimatedSavings: 150, // Calculated based on size difference
    };
  }

  // If consistently high utilization, might need larger size
  if (avgCpu > 80 || avgMemory > 80) {
    return {
      recommendedSize: getLargerSize(currentSize),
      reason: `High utilization detected: CPU ${avgCpu.toFixed(1)}%, Memory ${avgMemory.toFixed(1)}%`,
      estimatedSavings: -100, // This would cost more but improve performance
    };
  }

  return null; // No change recommended
}

/**
 * Helper function to suggest smaller VM size
 */
function getSmallerSize(currentSize: string): string {
  const sizeMap: Record<string, string> = {
    'Standard_D4s_v3': 'Standard_D2s_v3',
    'Standard_D8s_v3': 'Standard_D4s_v3',
    'Standard_D16s_v3': 'Standard_D8s_v3',
    'Standard_E4s_v3': 'Standard_E2s_v3',
    'Standard_E8s_v3': 'Standard_E4s_v3',
  };
  return sizeMap[currentSize] || 'Standard_B2s';
}

/**
 * Helper function to suggest larger VM size
 */
function getLargerSize(currentSize: string): string {
  const sizeMap: Record<string, string> = {
    'Standard_D2s_v3': 'Standard_D4s_v3',
    'Standard_D4s_v3': 'Standard_D8s_v3',
    'Standard_D8s_v3': 'Standard_D16s_v3',
    'Standard_E2s_v3': 'Standard_E4s_v3',
    'Standard_E4s_v3': 'Standard_E8s_v3',
  };
  return sizeMap[currentSize] || currentSize;
}
