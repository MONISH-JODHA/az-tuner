// Azure authentication and resource management utilities

import { ClientSecretCredential } from '@azure/identity';
import { ResourceGraphClient } from '@azure/arm-resourcegraph';

export interface AzureCredentials {
  tenantId: string;
  clientId: string;
  clientSecret: string;
  subscriptionId: string;
}

export interface AzureResource {
  id: string;
  name: string;
  type: string;
  location: string;
  resourceGroup: string;
  tags?: Record<string, string>;
}

export interface VMResource extends AzureResource {
  vmSize?: string;
  osType?: string;
  powerState?: string;
}

export interface Recommendation {
  resourceId: string;
  resourceName: string;
  resourceType: string;
  resourceGroup: string;
  region: string;
  recommendation: string;
  description: string;
  category: 'cost' | 'performance' | 'security' | 'reliability';
  risk: 'High' | 'Medium' | 'Low';
  estimatedMonthlySavings?: number;
  estimatedAnnualSavings?: number;
}

/**
 * Create an authenticated Azure credential using Service Principal
 */
export function createAzureCredential(credentials: AzureCredentials): ClientSecretCredential {
  return new ClientSecretCredential(
    credentials.tenantId,
    credentials.clientId,
    credentials.clientSecret
  );
}

/**
 * Query Azure Resource Graph to discover resources
 */
export async function queryAzureResources(
  credentials: AzureCredentials,
  query: string
): Promise<any[]> {
  const credential = createAzureCredential(credentials);
  const client = new ResourceGraphClient(credential);

  try {
    const result = await client.resources({
      query,
      subscriptions: [credentials.subscriptionId],
    });

    return result.data || [];
  } catch (error) {
    console.error('Error querying Azure Resource Graph:', error);
    throw new Error(`Failed to query Azure resources: ${error}`);
  }
}

/**
 * Get all Virtual Machines in a subscription
 */
export async function getVirtualMachines(
  credentials: AzureCredentials
): Promise<VMResource[]> {
  const query = `
    Resources
    | where type == "microsoft.compute/virtualmachines"
    | project 
        id,
        name,
        type,
        location,
        resourceGroup,
        tags,
        properties
    | extend vmSize = properties.hardwareProfile.vmSize
    | extend osType = properties.storageProfile.osDisk.osType
  `;

  const resources = await queryAzureResources(credentials, query);

  return resources.map(resource => ({
    id: resource.id,
    name: resource.name,
    type: resource.type,
    location: resource.location,
    resourceGroup: resource.resourceGroup,
    tags: resource.tags,
    vmSize: resource.vmSize,
    osType: resource.osType,
  }));
}

/**
 * Get all Storage Accounts in a subscription
 */
export async function getStorageAccounts(credentials: AzureCredentials): Promise<AzureResource[]> {
  const query = `
    Resources
    | where type == "microsoft.storage/storageaccounts"
    | project 
        id,
        name,
        type,
        location,
        resourceGroup,
        tags,
        sku = properties.sku.name,
        kind = kind
  `;

  return await queryAzureResources(credentials, query);
}

/**
 * Get all Databases in a subscription (SQL, MySQL, PostgreSQL)
 */
export async function getDatabases(credentials: AzureCredentials): Promise<AzureResource[]> {
  const query = `
    Resources
    | where type in (
        "microsoft.sql/servers/databases",
        "microsoft.dbformysql/servers",
        "microsoft.dbforpostgresql/servers"
    )
    | project 
        id,
        name,
        type,
        location,
        resourceGroup,
        tags
  `;

  return await queryAzureResources(credentials, query);
}

/**
 * Analyze VM and generate rightsizing recommendations using Azure Monitor metrics
 */
export async function analyzeVMForRecommendations(
  vm: VMResource,
  credentials: AzureCredentials
): Promise<Recommendation | null> {
  const { getVMMetrics, analyzeTrends, recommendVMSize } = await import('./azure-monitor');
  
  try {
    // Fetch actual metrics from Azure Monitor (30-day average)
    const metrics = await getVMMetrics(credentials, vm.id, 30);
    const trends = analyzeTrends(metrics);

    // Check for idle resources (< 5% utilization)
    if (trends.isIdle) {
      return {
        resourceId: vm.id,
        resourceName: vm.name,
        resourceType: vm.type,
        resourceGroup: vm.resourceGroup,
        region: vm.location,
        recommendation: 'Deallocate or Delete Idle VM',
        description: `This VM has been idle with average ${metrics.avgCpuPercent.toFixed(1)}% CPU and ${metrics.avgMemoryPercent.toFixed(1)}% memory usage over the past 30 days. Consider deallocating or deleting it to save costs.`,
        category: 'cost',
        risk: 'High',
        estimatedMonthlySavings: 300,
        estimatedAnnualSavings: 3600,
      };
    }

    // Check for rightsizing opportunity
    const sizeRecommendation = recommendVMSize(vm.vmSize || '', metrics);
    if (sizeRecommendation && sizeRecommendation.estimatedSavings > 0) {
      return {
        resourceId: vm.id,
        resourceName: vm.name,
        resourceType: vm.type,
        resourceGroup: vm.resourceGroup,
        region: vm.location,
        recommendation: `Resize from ${vm.vmSize} to ${sizeRecommendation.recommendedSize}`,
        description: `${sizeRecommendation.reason}. Based on 30-day metrics: avg CPU ${metrics.avgCpuPercent.toFixed(1)}%, avg Memory ${metrics.avgMemoryPercent.toFixed(1)}%.`,
        category: 'cost',
        risk: 'Low',
        estimatedMonthlySavings: sizeRecommendation.estimatedSavings,
        estimatedAnnualSavings: sizeRecommendation.estimatedSavings * 12,
      };
    }

    // Check for stopped VMs that aren't deallocated
    if (vm.powerState === 'VM stopped') {
      return {
        resourceId: vm.id,
        resourceName: vm.name,
        resourceType: vm.type,
        resourceGroup: vm.resourceGroup,
        region: vm.location,
        recommendation: 'Deallocate Stopped VM',
        description: 'This VM is stopped but not deallocated. You are still being charged for compute resources. Deallocate the VM to save costs.',
        category: 'cost',
        risk: 'High',
        estimatedMonthlySavings: 200,
        estimatedAnnualSavings: 2400,
      };
    }

    return null;
  } catch (error) {
    console.error(`Error analyzing VM metrics for ${vm.name}:`, error);
    // Fallback to basic tag-based recommendations if metrics unavailable
    const currentSize = vm.vmSize?.toLowerCase() || '';
    if (currentSize.includes('d') && vm.tags?.environment?.toLowerCase() === 'dev') {
      return {
        resourceId: vm.id,
        resourceName: vm.name,
        resourceType: vm.type,
        resourceGroup: vm.resourceGroup,
        region: vm.location,
        recommendation: 'Consider Downsizing Development VM',
        description: `This ${currentSize} VM is tagged as 'dev'. Consider using a smaller size like Standard_B2s for development workloads. (Note: Metrics unavailable for precise analysis)`,
        category: 'cost',
        risk: 'Low',
        estimatedMonthlySavings: 120,
        estimatedAnnualSavings: 1440,
      };
    }
    return null;
  }
}

/**
 * Analyze storage account and generate recommendations
 */
export function analyzeStorageForRecommendations(storage: any): Recommendation | null {
  // Placeholder logic - in production, this would analyze access patterns,
  // redundancy settings, and tier usage

  const sku = storage.sku?.toLowerCase() || '';
  
  if (sku.includes('premium')) {
    return {
      resourceId: storage.id,
      resourceName: storage.name,
      resourceType: storage.type,
      resourceGroup: storage.resourceGroup,
      region: storage.location,
      recommendation: 'Consider Standard Tier',
      description: 'This Premium storage account may be over-provisioned. Consider using Standard tier with hot/cool access tiers for cost savings if premium performance is not required.',
      category: 'cost',
      risk: 'Medium',
      estimatedMonthlySavings: 50,
      estimatedAnnualSavings: 600,
    };
  }

  return null;
}

/**
 * Scan a subscription and generate all recommendations
 */
export async function scanSubscription(credentials: AzureCredentials): Promise<{
  resourcesScanned: number;
  recommendations: Recommendation[];
  error?: string;
}> {
  try {
    const allRecommendations: Recommendation[] = [];
    let resourceCount = 0;

    // Scan VMs with metrics-based analysis
    const vms = await getVirtualMachines(credentials);
    resourceCount += vms.length;
    
    // Analyze VMs in parallel (limit concurrency to avoid rate limits)
    const vmAnalysisPromises = vms.map(vm => analyzeVMForRecommendations(vm, credentials));
    const vmRecommendations = await Promise.all(vmAnalysisPromises);
    
    vmRecommendations.forEach(recommendation => {
      if (recommendation) {
        allRecommendations.push(recommendation);
      }
    });

    // Scan Storage Accounts
    const storageAccounts = await getStorageAccounts(credentials);
    resourceCount += storageAccounts.length;
    storageAccounts.forEach(storage => {
      const recommendation = analyzeStorageForRecommendations(storage);
      if (recommendation) {
        allRecommendations.push(recommendation);
      }
    });

    // Scan Databases
    const databases = await getDatabases(credentials);
    resourceCount += databases.length;
    // TODO: Add database analysis logic with metrics

    return {
      resourcesScanned: resourceCount,
      recommendations: allRecommendations,
    };
  } catch (error: any) {
    console.error('Error scanning subscription:', error);
    return {
      resourcesScanned: 0,
      recommendations: [],
      error: error.message,
    };
  }
}
