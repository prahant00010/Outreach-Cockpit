import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:5000/api'
    : 'https://outreach-cockpit-9akk.onrender.com/api');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  config.headers['x-ocean-key'] = localStorage.getItem('OCEAN_API_KEY') || '';
  config.headers['x-prospeo-key'] = localStorage.getItem('PROSPEO_API_KEY') || '';
  config.headers['x-openai-key'] = localStorage.getItem('OPENAI_API_KEY') || '';
  config.headers['x-brevo-key'] = localStorage.getItem('BREVO_API_KEY') || '';
  config.headers['x-eazyreach-key'] = localStorage.getItem('EAZYREACH_API_KEY') || '';
  return config;
});

export const companyService = {
  search: async (industry, location, employeeCount) => {
    const response = await apiClient.post('/companies/search', { industry, location, employeeCount });
    return response.data;
  },
  getAll: async () => {
    const response = await apiClient.get('/companies');
    return response.data;
  },
};

export const contactService = {
  getByCompany: async (companyId) => {
    const response = await apiClient.get(`/contacts/company/${companyId}`);
    return response.data;
  },
  getAll: async () => {
    const response = await apiClient.get('/contacts');
    return response.data;
  },
};

export const emailService = {
  generate: async (recipientName, designation, companyName, serviceOffering) => {
    const response = await apiClient.post('/emails/generate', {
      recipientName,
      designation,
      companyName,
      serviceOffering,
    });
    return response.data;
  },
  send: async (contactId, campaignName, serviceOffering, subject, body) => {
    const response = await apiClient.post('/emails/send', {
      contactId,
      campaignName,
      serviceOffering,
      subject,
      body,
    });
    return response.data;
  },
};

export const trackingService = {
  getLogs: async () => {
    const response = await apiClient.get('/tracking/logs');
    return response.data;
  },
  sync: async () => {
    const response = await apiClient.post('/tracking/sync');
    return response.data;
  },
  getStats: async () => {
    const response = await apiClient.get('/tracking/stats');
    return response.data;
  },
};

export default apiClient;
