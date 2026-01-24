// Slack notification service using webhooks

interface SlackMessage {
  text: string;
  blocks?: any[];
}

/**
 * Send a message to Slack using webhook
 */
export async function sendSlackMessage(message: SlackMessage): Promise<boolean> {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;

  if (!webhookUrl) {
    console.warn('Slack webhook URL not configured. Skipping Slack notification.');
    return false;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      throw new Error(`Slack API error: ${response.statusText}`);
    }

    console.log('Slack message sent successfully');
    return true;
  } catch (error) {
    console.error('Error sending Slack message:', error);
    return false;
  }
}

/**
 * Send scan completion notification to Slack
 */
export async function sendScanCompletionSlack(
  subscriptionName: string,
  resourcesScanned: number,
  recommendationsFound: number,
  totalSavings: number
): Promise<boolean> {
  const message = {
    text: `✅ Azure Scan Complete: ${subscriptionName}`,
    blocks: [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: '☁️ Azure Scan Complete',
          emoji: true,
        },
      },
      {
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*Subscription:*\n${subscriptionName}`,
          },
          {
            type: 'mrkdwn',
            text: `*Resources Scanned:*\n${resourcesScanned}`,
          },
        ],
      },
      {
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*Recommendations:*\n${recommendationsFound}`,
          },
          {
            type: 'mrkdwn',
            text: `*Potential Savings:*\n$${totalSavings.toLocaleString()}/mo`,
          },
        ],
      },
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: {
              type: 'plain_text',
              text: 'View Dashboard',
              emoji: true,
            },
            url: `${process.env.NEXTAUTH_URL}/dashboard`,
            style: 'primary',
          },
        ],
      },
    ],
  };

  return sendSlackMessage(message);
}

/**
 * Send test notification to Slack
 */
export async function sendTestSlack(): Promise<boolean> {
  const message = {
    text: '✅ Test Notification from CloudKeeper Tuner',
    blocks: [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: '✅ Test Notification',
          emoji: true,
        },
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: 'This is a test message from *CloudKeeper Tuner*. Your Slack integration is configured correctly! 🎉',
        },
      },
      {
        type: 'divider',
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: "You'll receive notifications when:\n• Azure scans complete\n• New recommendations are found\n• High-risk issues are detected",
        },
      },
    ],
  };

  return sendSlackMessage(message);
}

/**
 * Send high-risk recommendation alert to Slack
 */
export async function sendHighRiskAlertSlack(
  recommendation: string,
  resourceName: string,
  estimatedSavings: number
): Promise<boolean> {
  const message = {
    text: `⚠️ High-Risk Recommendation: ${resourceName}`,
    blocks: [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: '⚠️ High-Risk Recommendation',
          emoji: true,
        },
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Recommendation:* ${recommendation}`,
        },
      },
      {
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*Resource:*\n${resourceName}`,
          },
          {
            type: 'mrkdwn',
            text: `*Potential Savings:*\n$${estimatedSavings}/mo`,
          },
        ],
      },
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: {
              type: 'plain_text',
              text: 'View Details',
              emoji: true,
            },
            url: `${process.env.NEXTAUTH_URL}/dashboard`,
            style: 'danger',
          },
        ],
      },
    ],
  };

  return sendSlackMessage(message);
}
