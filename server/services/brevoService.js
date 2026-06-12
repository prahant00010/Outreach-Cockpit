import axios from 'axios';

export const sendEmail = async (toEmail, toName, subject, body, customApiKey) => {
  const apiKey = customApiKey || process.env.BREVO_API_KEY;

  if (!apiKey) {
    console.log('[Brevo Service] Running in Mock Mode - No API Key provided.');
    await new Promise((resolve) => setTimeout(resolve, 800));

    return {
      success: true,
      messageId: `mock_msg_${Math.random().toString(36).substr(2, 9)}`,
      status: 'sent'
    };
  }

  try {
    const response = await axios.post(
      'https://api.brevo.com/v3/smtp/email',
      {
        sender: {
          name: 'Automated Outreach Pipeline',
          email: 'outreach@yourcompany.com'
        },
        to: [
          {
            email: toEmail,
            name: toName
          }
        ],
        subject: subject,
        htmlContent: body.replace(/\n/g, '<br/>')
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'api-key': apiKey
        }
      }
    );

    return {
      success: true,
      messageId: response.data.messageId || `brevo_msg_${Date.now()}`,
      status: 'sent'
    };
  } catch (error) {
    console.error('[Brevo API Error]:', error.response?.data || error.message);
    throw new Error(`Brevo API error: ${error.response?.data?.message || error.message}`);
  }
};
