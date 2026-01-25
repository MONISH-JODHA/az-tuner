export type IaCFormat = 'terraform' | 'bicep';

export interface RemediationParams {
  resourceId: string;
  action: string;
  properties: Record<string, any>;
}

export const generateTerraform = (params: RemediationParams): string => {
  const { resourceId, action, properties } = params;
  const resourceName = resourceId.split('/').pop() || 'resource';
  const actionLower = action.toLowerCase();

  // VM Right-Sizing
  if (actionLower === 'resize' && properties.targetSku) {
    return `# Terraform remediation for VM resizing
resource "azurerm_linux_virtual_machine" "${resourceName}" {
  name                = "${resourceName}"
  resource_group_name = "${resourceId.split('/')[4]}"
  location            = "eastus" # Update as needed
  size                = "${properties.targetSku}"
  
  # ... other existing configuration ...
}

# Note: This is a partial configuration focusing on the size change.
# Ensure you import the existing state before applying:
# terraform import azurerm_linux_virtual_machine.${resourceName} ${resourceId}`;
  }

  // Disk Cleanup
  if (actionLower === 'delete' || actionLower === 'delete_disk') {
    return `# Terraform remediation for deleting unattached disk
# WARNING: This will destroy the resource
resource "azurerm_managed_disk" "${resourceName}" {
  # resource configuration...
}

# To delete via Terraform, simply remove the resource block from your configuration
# and run 'terraform apply'.`;
  }

  // Storage Tier
  if (action === 'change_tier' && properties.targetTier) {
    return `# Terraform remediation for Storage Account tier
resource "azurerm_storage_account" "${resourceName}" {
  name                     = "${resourceName}"
  resource_group_name      = "${resourceId.split('/')[4]}"
  location                 = "eastus"
  account_tier             = "${properties.targetTier}"
  account_replication_type = "LRS" # Verify existing replication
}

# Import command:
# terraform import azurerm_storage_account.${resourceName} ${resourceId}`;
  }

  return `# No automated remediation available for action: ${action}`;
};

export const generateBicep = (params: RemediationParams): string => {
  const { resourceId, action, properties } = params;
  const resourceName = resourceId.split('/').pop() || 'resource';
  const actionLower = action.toLowerCase();

  // VM Right-Sizing
  if (actionLower === 'resize' && properties.targetSku) {
    return `// Bicep remediation for VM resizing
resource vm '${resourceName}' existing = {
  name: '${resourceName}'
}

resource vm_update 'Microsoft.Compute/virtualMachines@2021-03-01' = {
  name: '${resourceName}'
  location: vm.location
  properties: {
    hardwareProfile: {
      vmSize: '${properties.targetSku}'
    }
  }
}`;
  }

  // Storage Tier
  if (action === 'change_tier' && properties.targetTier) {
    return `// Bicep remediation for Storage Account tier
resource sa '${resourceName}' existing = {
  name: '${resourceName}'
}

resource sa_update 'Microsoft.Storage/storageAccounts@2021-04-01' = {
  name: '${resourceName}'
  location: sa.location
  kind: 'StorageV2'
  sku: {
    name: '${properties.targetTier}_LRS' // Validate replication type
  }
}`;
  }

  return `// No automated remediation available for action: ${action}`;
};
