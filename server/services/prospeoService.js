import axios from 'axios';
import { generateMockContacts } from '../utils/mockData.js';

export const findContacts = async (companyName, domain, customApiKey) => {
  const apiKey = customApiKey || process.env.PROSPEO_API_KEY;

  if (!apiKey) {
    console.log('[Prospeo Service] Running in Mock Mode - No API Key provided.');
    await new Promise((resolve) => setTimeout(resolve, 800));
    return generateMockContacts(companyName, domain);
  }

  try {
    const response = await axios.post(
      'https://api.prospeo.io/v1/company-email-finder',
      {
        company: companyName,
        domain: domain
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey
        }
      }
    );

    if (response.data && response.data.response && response.data.response.email_list) {
      return response.data.response.email_list.map((contact) => ({
        name: contact.name || `${contact.first_name || ''} ${contact.last_name || ''}`.trim() || 'Unknown',
        designation: contact.role || contact.title || 'Decision Maker',
        email: contact.email,
        prospeoId: contact.uid || `pr_${Math.random().toString(36).substr(2, 9)}`
      }));
    }

    return [];
  } catch (error) {
    console.error('[Prospeo API Error]:', error.response?.data || error.message);
    throw new Error(`Prospeo API error: ${error.response?.data?.message || error.message}`);
  }
};
