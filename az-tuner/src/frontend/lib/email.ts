// Email notification service using nodemailer

import nodemailer from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER || process.env.EMAIL_USER,
      pass: process.env.SMTP_PASSWORD || process.env.EMAIL_PASS,
    },
  });
};

/**
 * Send an email notification
 */
export async function sendEmail({ to, subject, html }: EmailOptions): Promise<boolean> {
  const user = process.env.SMTP_USER || process.env.EMAIL_USER;
  const pass = process.env.SMTP_PASSWORD || process.env.EMAIL_PASS;

  if (!user || !pass) {
    console.warn('Email configuration missing. Skipping email send.');
    return false;
  }

  try {
    const transporter = createTransporter();

    await transporter.sendMail({
      from: `"CloudKeeper Tuner" <${user}>`,
      to,
      subject,
      html,
    });

    console.log(`Email sent successfully to ${to}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

/**
 * Send scan completion notification email
 */
export async function sendScanCompletionEmail(
  userEmail: string,
  subscriptionName: string,
  resourcesScanned: number,
  recommendationsFound: number,
  totalSavings: number
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .stat-box { background: white; padding: 20px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #3b82f6; }
        .stat-label { color: #6b7280; font-size: 14px; }
        .stat-value { font-size: 24px; font-weight: bold; color: #1f2937; margin-top: 5px; }
        .savings { color: #10b981; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin-top: 20px; }
        .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>☁️ Scan Complete!</h1>
          <p>Azure Subscription: ${subscriptionName}</p>
        </div>
        <div class="content">
          <p>Hi there,</p>
          <p>Your Azure subscription scan has completed successfully. Here's what we found:</p>
          
          <div class="stat-box">
            <div class="stat-label">Resources Scanned</div>
            <div class="stat-value">${resourcesScanned}</div>
          </div>
          
          <div class="stat-box">
            <div class="stat-label">Recommendations Found</div>
            <div class="stat-value">${recommendationsFound}</div>
          </div>
          
          <div class="stat-box">
            <div class="stat-label">Potential Monthly Savings</div>
            <div class="stat-value savings">$${totalSavings.toLocaleString()}</div>
          </div>
          
          <a href="${process.env.NEXTAUTH_URL}/dashboard" class="button">
            View Recommendations →
          </a>
          
          <div class="footer">
            <p>CloudKeeper Tuner - Azure Cloud Optimization</p>
            <p>You're receiving this because you enabled email notifications.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: userEmail,
    subject: `✅ Scan Complete: ${recommendationsFound} recommendations found`,
    html,
  });
}

export async function sendInvitationEmail(
  userEmail: string,
  orgName: string,
  inviterName: string,
  inviteLink: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #3b82f6; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Join ${orgName} on CloudKeeper</h1>
        </div>
        <div class="content">
          <p>Hi there,</p>
          <p><strong>${inviterName}</strong> has invited you to join the <strong>${orgName}</strong> organization.</p>
          
          <a href="${inviteLink}" class="button">Accept Invitation</a>
          
          <p style="margin-top:20px; font-size:12px; color:#666;">
            Or paste this link: ${inviteLink}
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: userEmail,
    subject: `Invitation to join ${orgName}`,
    html,
  });
}
