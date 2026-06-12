import axios from 'axios';
import { mockEmailBody } from '../utils/mockData.js';

export const generateEmail = async (recipientName, designation, companyName, serviceOffering, customApiKey) => {
  const apiKey = customApiKey || process.env.OPENAI_API_KEY;

  if (!apiKey) {
    console.log('[OpenAI Service] Running in Mock Mode - No API Key provided.');
    await new Promise((resolve) => setTimeout(resolve, 800));
    return mockEmailBody(recipientName, designation, companyName, serviceOffering);
  }

  try {
    const prompt = `
      You are a high-performing Sales Development Representative. Write a concise, personalized, and highly engaging cold outreach email.
      
      Details:
      - Recipient Name: ${recipientName}
      - Recipient Title: ${designation}
      - Company Name: ${companyName}
      - User's Service/Product Offering: ${serviceOffering}
      
      Guidelines:
      - Write a catchy, relevant Subject Line.
      - Start with a personalized opening hook based on their designation at ${companyName}.
      - State the service offering clearly, explaining how it benefits them.
      - End with a clean, low-friction Call To Action (e.g. asking for a 10-minute chat or sending a brief demo video).
      - Do NOT use bracket placeholders like [My Name] or [Your Company]. Write it as a complete ready-to-send draft. Use generic signature details like 'Outreach Manager'.
      - Keep the total email under 150 words.
      
      Format the response exactly as:
      Subject: [Subject Line]
      
      [Email Body]
    `;

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are an expert sales copywriter. Respond ONLY with the email subject and body.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        }
      }
    );

    const emailContent = response.data?.choices?.[0]?.message?.content;
    if (emailContent) {
      return emailContent.trim();
    }
    
    throw new Error('Empty response from OpenAI');
  } catch (error) {
    console.error('[OpenAI API Error]:', error.response?.data || error.message);
    throw new Error(`OpenAI API error: ${error.response?.data?.error?.message || error.message}`);
  }
};
