import axios from 'axios';
import { mockCompanies } from '../utils/mockData.js';

export const searchCompanies = async (industry, location, employeeCount, customApiKey) => {
  const apiKey = customApiKey || process.env.OCEAN_API_KEY;

  if (!apiKey) {
    console.log('[Ocean.io Service] Running in Mock Mode - No API Key provided.');
    await new Promise((resolve) => setTimeout(resolve, 800));

    return mockCompanies.filter((company) => {
      let matches = true;
      if (industry && !company.industry.toLowerCase().includes(industry.toLowerCase())) {
        matches = false;
      }
      if (location && !company.location.toLowerCase().includes(location.toLowerCase())) {
        matches = false;
      }
      if (employeeCount) {
        const count = parseInt(employeeCount, 10);
        if (company.employeeCount < count * 0.5 || company.employeeCount > count * 1.8) {
          matches = false;
        }
      }
      return matches;
    });
  }

  try {
    const response = await axios.post(
      'https://api.ocean.io/v1/companies/search',
      {
        filters: {
          industry: industry || undefined,
          location: location || undefined,
          employee_count: employeeCount ? parseInt(employeeCount, 10) : undefined
        }
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        }
      }
    );

    return response.data.results.map((comp) => ({
      oceanId: comp.id || `co_${Math.random().toString(36).substr(2, 9)}`,
      name: comp.name,
      website: comp.domain || comp.website,
      industry: comp.industry || industry,
      location: comp.location?.city || comp.location?.country || location,
      employeeCount: comp.employee_count || comp.employees
    }));
  } catch (error) {
    console.error('[Ocean.io API Error]:', error.response?.data || error.message);
    throw new Error(`Ocean.io API error: ${error.response?.data?.message || error.message}`);
  }
};
