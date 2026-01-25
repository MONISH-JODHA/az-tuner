import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { generateTerraform, generateBicep } from '@/lib/iac-generators';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { format, resourceId, action, properties } = await req.json();

    if (!resourceId || !action) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    let code = '';
    const remediationParams = { resourceId, action, properties: properties || {} };

    if (format === 'terraform') {
      code = generateTerraform(remediationParams);
    } else if (format === 'bicep') {
      code = generateBicep(remediationParams);
    } else {
      return NextResponse.json(
        { error: 'Invalid format. Use "terraform" or "bicep"' },
        { status: 400 }
      );
    }

    return NextResponse.json({ code });
  } catch (error) {
    console.error('Error generating IaC:', error);
    return NextResponse.json(
      { error: 'Failed to generate code' },
      { status: 500 }
    );
  }
}
