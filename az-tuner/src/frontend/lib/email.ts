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
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
};

/**
 * Send an email notification
 */
export async function sendEmail({ to, subject, html }: EmailOptions): Promise<boolean> {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    console.warn('Email configuration missing. Skipping email send.');
    return false;
  }

  try {
    const transporter = createTransporter();

    await transporter.sendMail({
      from: `"CloudKeeper Tuner" <${process.env.SMTP_USER}>`,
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

/**
 * Send test notification email
 */
export async function sendTestEmail(userEmail: string): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Test Notification</h1>
        </div>
        <div class="content">
          <p>Hi there,</p>
          <p>This is a test email from CloudKeeper Tuner. Your email notifications are configured correctly!</p>
          <p>You'll receive notifications when:</p>
          <ul>
            <li>Azure scans complete</li>
            <li>New recommendations are found</li>
            <li>High-risk issues are detected</li>
          </ul>
          <p style="margin-top: 30px; color: #6b7280; font-size: 12px;">
            CloudKeeper Tuner - Azure Cloud Optimization
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: userEmail,
    subject: '✅ Test Notification - CloudKeeper Tuner',
    html,
  });
}
