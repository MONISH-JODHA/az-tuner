import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Pre-built templates data
const templates = [
  // Cost Optimization Templates
  {
    name: 'VM Right-Sizing Optimizer',
    description: 'Identifies oversized virtual machines and recommends appropriate SKU downsizes based on actual utilization patterns over the past 30 days.',
    category: 'cost_optimization',
    targetScope: 'subscription',
    icon: 'TrendingDown',
    isPremium: false,
    estimatedImpact: 'High',
    averageTimeSaved: 4,
    tags: ['compute', 'vms', 'savings'],
    config: {
      rules: [
        { resourceType: 'Microsoft.Compute/virtualMachines', action: 'resize', threshold: 0.3 },
      ],
      parameters: {
        cpuThreshold: 30,
        memoryThreshold: 40,
        evaluationPeriodDays: 30,
      },
    },
  },
  {
    name: 'Unattached Disk Cleanup',
    description: 'Finds and flags unattached managed disks that are incurring storage costs without being used by any VM.',
    category: 'cost_optimization',
    targetScope: 'subscription',
    icon: 'Database',
    isPremium: false,
    estimatedImpact: 'Medium',
    averageTimeSaved: 2,
    tags: ['storage', 'disks', 'cleanup'],
    config: {
      rules: [
        { resourceType: 'Microsoft.Compute/disks', action: 'delete', condition: 'unattached' },
      ],
      parameters: {
        minAgeDays: 7,
      },
    },
  },
  {
    name: 'Storage Tier Optimization',
    description: 'Analyzes storage account access patterns and recommends moving infrequently accessed blobs to cool or archive tiers.',
    category: 'cost_optimization',
    targetScope: 'subscription',
    icon: 'Archive',
    isPremium: false,
    estimatedImpact: 'High',
    averageTimeSaved: 3,
    tags: ['storage', 'blobs', 'tiering'],
    config: {
      rules: [
        { resourceType: 'Microsoft.Storage/storageAccounts/blobServices/containers', action: 'change_tier' },
      ],
      parameters: {
        coolTierThresholdDays: 30,
        archiveTierThresholdDays: 90,
      },
    },
  },
  {
    name: 'Reserved Instance Optimizer',
    description: 'Analyzes your compute usage patterns and recommends Reserved Instance purchases for maximum savings.',
    category: 'cost_optimization',
    targetScope: 'subscription',
    icon: 'DollarSign',
    isPremium: true,
    estimatedImpact: 'High',
    averageTimeSaved: 6,
    tags: ['compute', 'ri', 'savings', 'advanced'],
    config: {
      rules: [
        { resourceType: 'Microsoft.Compute/virtualMachines', action: 'analyze_ri', threshold: 0.7 },
      ],
      parameters: {
        minimumUtilization: 70,
        termLength: 12,
      },
    },
  },

  // Security Hardening Templates
  {
    name: 'Network Security Baseline',
    description: 'Enforces network security best practices including NSG rules, private endpoints, and DDoS protection.',
    category: 'security_hardening',
    targetScope: 'subscription',
    icon: 'Shield',
    isPremium: false,
    estimatedImpact: 'High',
    averageTimeSaved: 5,
    tags: ['network', 'security', 'nsg'],
    config: {
      rules: [
        { resourceType: 'Microsoft.Network/networkSecurityGroups', action: 'audit_rules' },
        { resourceType: 'Microsoft.Network/publicIPAddresses', action: 'review' },
      ],
      parameters: {
        blockAllInbound: false,
        allowedPorts: [443, 22],
      },
    },
  },
  {
    name: 'Identity & Access Review',
    description: 'Audits Azure AD roles, RBAC assignments, and service principals for excessive permissions and dormant accounts.',
    category: 'security_hardening',
    targetScope: 'subscription',
    icon: 'UserCheck',
    isPremium: true,
    estimatedImpact: 'High',
    averageTimeSaved: 8,
    tags: ['iam', 'rbac', 'security', 'advanced'],
    config: {
      rules: [
        { resourceType: 'Microsoft.Authorization/roleAssignments', action: 'audit' },
      ],
      parameters: {
        dormantDays: 90,
        flagOwnerRoles: true,
      },
    },
  },
  {
    name: 'Encryption Compliance Check',
    description: 'Verifies all storage accounts, VMs, and databases are using encryption at rest with customer-managed keys.',
    category: 'security_hardening',
    targetScope: 'subscription',
    icon: 'Lock',
    isPremium: false,
    estimatedImpact: 'Medium',
    averageTimeSaved: 3,
    tags: ['encryption', 'compliance', 'storage'],
    config: {
      rules: [
        { resourceType: 'Microsoft.Storage/storageAccounts', action: 'check_encryption' },
        { resourceType: 'Microsoft.Compute/disks', action: 'check_encryption' },
      ],
      parameters: {
        requireCMK: true,
      },
    },
  },

  // Compliance Templates
  {
    name: 'CIS Azure Foundations Benchmark',
    description: 'Implements CIS Azure Foundations Benchmark v1.5.0 security controls across your subscription.',
    category: 'compliance',
    targetScope: 'subscription',
    icon: 'CheckCircle',
    isPremium: true,
    estimatedImpact: 'High',
    averageTimeSaved: 12,
    tags: ['cis', 'compliance', 'benchmark', 'advanced'],
    config: {
      rules: [
        { resourceType: 'all', action: 'cis_audit', framework: 'CIS_v1.5.0' },
      ],
      parameters: {
        autoRemediate: false,
        severityThreshold: 'Medium',
      },
    },
  },
  {
    name: 'HIPAA Compliance Scanner',
    description: 'Scans for HIPAA compliance requirements including encryption, access controls, and audit logging.',
    category: 'compliance',
    targetScope: 'subscription',
    icon: 'FileText',
    isPremium: true,
    estimatedImpact: 'High',
    averageTimeSaved: 10,
    tags: ['hipaa', 'compliance', 'healthcare', 'advanced'],
    config: {
      rules: [
        { resourceType: 'all', action: 'hipaa_audit' },
      ],
      parameters: {
        requireEncryption: true,
        requireAuditLogs: true,
        retentionDays: 365,
      },
    },
  },
  {
    name: 'Data Residency Enforcer',
    description: 'Ensures all resources are deployed in approved regions for data residency and sovereignty compliance.',
    category: 'compliance',
    targetScope: 'subscription',
    icon: 'Globe',
    isPremium: false,
    estimatedImpact: 'Medium',
    averageTimeSaved: 2,
    tags: ['compliance', 'regions', 'governance'],
    config: {
      rules: [
        { resourceType: 'all', action: 'check_region' },
      ],
      parameters: {
        allowedRegions: ['eastus', 'eastus2', 'westus2'],
        blockDeployment: false,
      },
    },
  },

  // Performance Optimization Templates
  {
    name: 'Database Performance Tuner',
    description: 'Analyzes Azure SQL Database and Cosmos DB performance metrics and recommends scaling or indexing improvements.',
    category: 'performance',
    targetScope: 'subscription',
    icon: 'Zap',
    isPremium: true,
    estimatedImpact: 'High',
    averageTimeSaved: 6,
    tags: ['database', 'performance', 'sql', 'advanced'],
    config: {
      rules: [
        { resourceType: 'Microsoft.Sql/servers/databases', action: 'analyze_performance' },
        { resourceType: 'Microsoft.DocumentDb/databaseAccounts', action: 'analyze_performance' },
      ],
      parameters: {
        dtuThreshold: 80,
        queryTimeoutMs: 5000,
      },
    },
  },
  {
    name: 'CDN & Caching Optimizer',
    description: 'Identifies static content and recommends Azure CDN configuration for improved performance and reduced costs.',
    category: 'performance',
    targetScope: 'subscription',
    icon: 'Wifi',
    isPremium: false,
    estimatedImpact: 'Medium',
    averageTimeSaved: 4,
    tags: ['cdn', 'performance', 'caching'],
    config: {
      rules: [
        { resourceType: 'Microsoft.Web/sites', action: 'analyze_caching' },
        { resourceType: 'Microsoft.Storage/storageAccounts', action: 'cdn_recommendation' },
      ],
      parameters: {
        minTrafficMbps: 10,
        cacheTtlSeconds: 3600,
      },
    },
  },
];

async function seedTemplates() {
  console.log('🌱 Seeding recommendation templates...');

  try {
    // Clear existing templates
    await prisma.recommendationTemplate.deleteMany({});
    console.log('✓ Cleared existing templates');

    // Insert new templates
    for (const template of templates) {
      const created = await prisma.recommendationTemplate.create({
        data: template,
      });
      console.log(`✓ Created template: ${created.name}`);
    }

    console.log(`\n✅ Successfully seeded ${templates.length} templates!`);
    console.log('\nTemplate breakdown:');
    console.log(`  - Cost Optimization: 4`);
    console.log(`  - Security Hardening: 3`);
    console.log(`  - Compliance: 3`);
    console.log(`  - Performance: 2`);
    console.log(`\nPremium templates: ${templates.filter((t) => t.isPremium).length}`);
  } catch (error) {
    console.error('❌ Error seeding templates:', error);
    throw error;
  }
}

// Run the seed function
seedTemplates()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
