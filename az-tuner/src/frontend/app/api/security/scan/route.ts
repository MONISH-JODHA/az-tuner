import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

const descriptions = [
  "Storage Account 'stdataprod' allows public access. Disable public access to prevent unauthorized data exposure.",
  "MFA is not enabled for root account. Enable MFA to secure privileged access.",
  "SQL Database 'sql-app-db' TDE encryption is disabled. Enable Transparent Data Encryption.",
  "NSG 'nsg-web' allows inbound traffic on port 22 from 'Any'. Restrict SSH access to specific IP ranges.",
  "Key Vault 'kv-secrets' soft-delete is disabled. Enable soft-delete to protect against accidental deletion.",
  "Standard Load Balancer 'lb-app' does not have diagnostic logs enabled.",
  "VM 'vm-backend-01' is running an end-of-life OS version (Ubuntu 18.04). Upgrade to a supported version.",
  "Subscription has more than 3 owners. Follow principle of least privilege."
];

const generateFindings = () => {
  return descriptions.map((desc, i) => ({
    id: `sec-${i + 1}`,
    checkId: `CIS-1.${i + 1}`,
    severity: i < 2 ? 'Critical' : i < 5 ? 'High' : 'Medium',
    status: Math.random() > 0.3 ? 'Fail' : 'Pass',
    resourceId: `/subscriptions/sub-1/resourceGroups/rg-app/providers/Microsoft.Compute/virtualMachines/vm-${i}`,
    description: desc,
    remediationStep: "Navigate to the Azure Portal resource blade -> Configuration -> Settings. Toggle the setting to disabled.",
    rationale: "This configuration exposes your resource to the public internet, increasing the attack surface.",
    impact: "High risk of data exfiltration or unauthorized access.",
    category: i < 3 ? 'Identity' : i < 6 ? 'Network' : 'Compute',
    complianceFrameworks: ['CIS', 'NIST', 'HIPAA']
  }));
};

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const findings = generateFindings();
  
  const metrics = {
    score: 72,
    passingChecks: findings.filter(f => f.status === 'Pass').length,
    failingChecks: findings.filter(f => f.status === 'Fail').length,
    criticalFailures: findings.filter(f => f.status === 'Fail' && f.severity === 'Critical').length,
  };

  return NextResponse.json({ findings, metrics });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Simulate scan delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  return NextResponse.json({ success: true, message: 'Scan completed successfully' });
}
