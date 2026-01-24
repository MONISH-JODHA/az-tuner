import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { sendTestEmail } from '@/lib/email';
import { sendTestSlack } from '@/lib/slack';

// POST /api/notifications/test - Send test notifications
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type } = body; // 'email' or 'slack'

    if (type === 'email') {
      const success = await sendTestEmail(session.user.email!);
      
      if (success) {
        return NextResponse.json({
          success: true,
          message: 'Test email sent successfully! Check your inbox.',
        });
      } else {
        return NextResponse.json({
          success: false,
          message: 'Failed to send test email. Please check your SMTP configuration.',
        }, { status: 500 });
      }
    } else if (type === 'slack') {
      const success = await sendTestSlack();
      
      if (success) {
        return NextResponse.json({
          success: true,
          message: 'Test message sent to Slack successfully!',
        });
      } else {
        return NextResponse.json({
          success: false,
          message: 'Failed to send Slack message. Please check your webhook URL.',
        }, { status: 500 });
      }
    } else {
      return NextResponse.json(
        { error: 'Invalid notification type' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error sending test notification:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
