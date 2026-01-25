import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { getServerSession } from 'next-auth';
import { generateTerraform } from '../../../../lib/iac-generators';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(); // Optional check for auth

    const { type, items } = await request.json();

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return NextResponse.json(
        { success: false, message: 'Email configuration missing on server' },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const recipient = session?.user?.email || process.env.EMAIL_USER;

    let subject = 'Test Notification';
    let text = 'This is a test notification from CloudKeeper Tuner.';
    let attachments: any[] = [];

    if (type === 'batch') {
      subject = 'Batch Remediation Plan Created';
      text = 'Your batch remediation plan (Terraform) has been generated and is attached. Please review before applying.';
      
      // Use items from request or fallback to simulation
      const winsToProcess = items && Array.isArray(items) && items.length > 0 ? items : [
        {
          resourceId: '/subscriptions/demo/resourceGroups/rg-data/providers/Microsoft.Compute/disks/unused-disk-01',
          action: 'delete_disk',
          properties: {}
        },
        {
          resourceId: '/subscriptions/demo/resourceGroups/rg-dev/providers/Microsoft.Compute/virtualMachines/dev-vm-01',
          action: 'resize',
          properties: { targetSku: 'Basic_A0' }
        },
        {
          resourceId: '/subscriptions/demo/resourceGroups/rg-sql/providers/Microsoft.Sql/servers/sql-prod',
          action: 'resize',
          properties: { targetSku: 'Standard_S2' }
        },
      ];

      const fullCode = winsToProcess.map((win: any) => `
# Resource: ${win.resourceId ? win.resourceId.split('/').pop() : 'resource'}
# Action: ${win.action || 'unknown'}
${generateTerraform(win as any)}
`).join('\n\n');

      attachments = [
        {
          filename: 'batch_remediation_plan.tf',
          content: fullCode,
        }
      ];
    }

    const info = await transporter.sendMail({
      from: `"CloudKeeper Tuner" <${process.env.EMAIL_USER}>`,
      to: recipient,
      subject: subject,
      text: text,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #2563eb;">CloudKeeper Tuner</h2>
          <p>${text}</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #666;">
            Sent to ${recipient}
          </p>
        </div>
      `,
      attachments: attachments,
    });

    console.log('Message sent: %s', info.messageId);

    return NextResponse.json({ success: true, message: 'Email sent successfully via Gmail!' });
  } catch (error) {
    console.error('Email send error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to send email' },
      { status: 500 }
    );
  }
}
