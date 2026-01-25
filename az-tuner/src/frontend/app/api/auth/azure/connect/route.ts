import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const isMock = searchParams.get('mock') === 'true';

  const clientId = process.env.AZURE_CLIENT_ID;
  const redirectUri = process.env.AZURE_REDIRECT_URI || 'http://localhost:3000/api/auth/azure/callback';
  const tenantId = process.env.AZURE_TENANT_ID || 'common';

  if (isMock || !clientId) {
    // MOCK FLOW: Redirect directly to callback with a mock code
    console.log('Initiating Mock Azure OAuth Flow...');
    const mockCallbackUrl = `/api/auth/azure/callback?code=MOCK_AUTH_CODE_${Date.now()}&state=mock_state&mock=true`;
    return NextResponse.redirect(new URL(mockCallbackUrl, req.url));
  }

  // REAL FLOW
  const scope = 'https://management.azure.com/user_impersonation offline_access openid profile email';
  const authorizationUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(
    redirectUri
  )}&response_mode=query&scope=${encodeURIComponent(scope)}&state=some_random_state`;

  return NextResponse.redirect(authorizationUrl);
}
