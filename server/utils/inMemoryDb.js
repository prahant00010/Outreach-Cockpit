export const dbStore = {
  companies: [],
  contacts: [],
  campaigns: [],
  logs: []
};

import { mockCompanies } from './mockData.js';

dbStore.companies = mockCompanies.map((c, i) => ({
  _id: `mem_co_${i + 1}`,
  name: c.name,
  website: c.website,
  industry: c.industry,
  location: c.location,
  employeeCount: c.employeeCount,
  oceanId: c.oceanId,
  createdAt: new Date(),
  updatedAt: new Date()
}));

import { generateMockContacts } from './mockData.js';
dbStore.companies.forEach((co) => {
  const cons = generateMockContacts(co.name, co.website);
  cons.forEach((con, index) => {
    dbStore.contacts.push({
      _id: `mem_con_${co._id}_${index + 1}`,
      company: co._id,
      name: con.name,
      designation: con.designation,
      email: con.email,
      prospeoId: con.prospeoId,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  });
});
