// Azure resource action utilities for applying recommendations

import { ComputeManagementClient } from '@azure/arm-compute';
import { StorageManagementClient } from '@azure/arm-storage';
import { AzureCredentials, createAzureCredential } from './azure';

export interface ActionResult {
  success: boolean;
  message: string;
  error?: string;
}

/**
 * Resize a Virtual Machine to a different size
 */
export async function resizeVM(
  credentials: AzureCredentials,
  resourceId: string,
  newVMSize: string
): Promise<ActionResult> {
  try {
    const credential = createAzureCredential(credentials);
    const computeClient = new ComputeManagementClient(credential, credentials.subscriptionId);

    // Parse resource ID to get resource group and VM name
    const parts = resourceId.split('/');
    const resourceGroup = parts[4];
    const vmName = parts[8];

    console.log(`Resizing VM ${vmName} to ${newVMSize}...`);

    // Get current VM
    const vm = await computeClient.virtualMachines.get(resourceGroup, vmName);

    // Update VM size
    const result = await computeClient.virtualMachines.beginUpdateAndWait(resourceGroup, vmName, {
      hardwareProfile: {
        vmSize: newVMSize,
      },
    });

    return {
      success: true,
      message: `Successfully resized VM ${vmName} from ${vm.hardwareProfile?.vmSize} to ${newVMSize}`,
    };
  } catch (error: any) {
    console.error('Error resizing VM:', error);
    return {
      success: false,
      message: 'Failed to resize VM',
      error: error.message,
    };
  }
}

/**
 * Deallocate a Virtual Machine (stop and release compute resources)
 */
export async function deallocateVM(
  credentials: AzureCredentials,
  resourceId: string
): Promise<ActionResult> {
  try {
    const credential = createAzureCredential(credentials);
    const computeClient = new ComputeManagementClient(credential, credentials.subscriptionId);

    const parts = resourceId.split('/');
    const resourceGroup = parts[4];
    const vmName = parts[8];

    console.log(`Deallocating VM ${vmName}...`);

    await computeClient.virtualMachines.beginDeallocateAndWait(resourceGroup, vmName);

    return {
      success: true,
      message: `Successfully deallocated VM ${vmName}. It is now stopped and no longer incurring compute charges.`,
    };
  } catch (error: any) {
    console.error('Error deallocating VM:', error);
    return {
      success: false,
      message: 'Failed to deallocate VM',
      error: error.message,
    };
  }
}

/**
 * Change storage account access tier
 */
export async function changeStorageTier(
  credentials: AzureCredentials,
  resourceId: string,
  newTier: 'Hot' | 'Cool' | 'Archive'
): Promise<ActionResult> {
  try {
    const credential = createAzureCredential(credentials);
    const storageClient = new StorageManagementClient(credential, credentials.subscriptionId);

    const parts = resourceId.split('/');
    const resourceGroup = parts[4];
    const accountName = parts[8];

    console.log(`Changing storage account ${accountName} tier to ${newTier}...`);

    await storageClient.storageAccounts.update(resourceGroup, accountName, {
      accessTier: newTier,
    });

    return {
      success: true,
      message: `Successfully changed storage account ${accountName} access tier to ${newTier}`,
    };
  } catch (error: any) {
    console.error('Error changing storage tier:', error);
    return {
      success: false,
      message: 'Failed to change storage tier',
      error: error.message,
    };
  }
}

/**
 * Validate that a recommendation action can be performed
 */
export function validateRecommendationAction(
  recommendation: any,
  actionType: string
): { valid: boolean; error?: string } {
  // Check recommendation status
  if (recommendation.status !== 'active') {
    return {
      valid: false,
      error: 'Recommendation is not active and cannot be applied',
    };
  }

  // Validate action type matches recommendation
  if (actionType === 'resize_vm') {
    if (!recommendation.recommendation.toLowerCase().includes('resize')) {
      return {
        valid: false,
        error: 'This recommendation does not involve resizing',
      };
    }
  }

  if (actionType === 'deallocate_vm') {
    if (!recommendation.recommendation.toLowerCase().includes('deallocate')) {
      return {
        valid: false,
        error: 'This recommendation does not involve deallocation',
      };
    }
  }

  if (actionType === 'change_storage_tier') {
    if (!recommendation.resourceType.includes('storage')) {
      return {
        valid: false,
        error: 'This recommendation is not for a storage account',
      };
    }
  }

  return { valid: true };
}

/**
 * Extract new VM size from recommendation description
 */
export function extractNewVMSize(recommendation: string): string | null {
  // Match patterns like "Resize from X to Y" or "to Standard_B2s"
  const match = recommendation.match(/to (Standard_[A-Za-z0-9_]+)/);
  return match ? match[1] : null;
}

/**
 * Extract storage tier from recommendation
 */
export function extractStorageTier(recommendation: string): 'Hot' | 'Cool' | 'Archive' | null {
  const lower = recommendation.toLowerCase();
  if (lower.includes('hot tier') || lower.includes('hot access')) return 'Hot';
  if (lower.includes('cool tier') || lower.includes('cool access')) return 'Cool';
  if (lower.includes('archive')) return 'Archive';
  return null;
}
