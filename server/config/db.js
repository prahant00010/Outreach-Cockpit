import mongoose from 'mongoose';
import dns from 'dns';
import Company from '../models/Company.js';
import Contact from '../models/Contact.js';
import { mockCompanies, generateMockContacts } from '../utils/mockData.js';

const seedDbIfEmpty = async () => {
  try {
    const companyCount = await Company.countDocuments();
    if (companyCount === 0) {
      console.log('MongoDB Seeding: No companies found in cluster database. Seeding initial datasets...');
      
      const seededCompanies = [];
      for (const comp of mockCompanies) {
        const company = new Company({
          name: comp.name,
          website: comp.website,
          industry: comp.industry,
          location: comp.location,
          employeeCount: comp.employeeCount,
          oceanId: comp.oceanId
        });
        await company.save();
        seededCompanies.push(company);
      }
      
      let contactsCount = 0;
      for (const co of seededCompanies) {
        const cons = generateMockContacts(co.name, co.website);
        for (const con of cons) {
          const contact = new Contact({
            company: co._id,
            name: con.name,
            designation: con.designation,
            email: con.email,
            prospeoId: con.prospeoId
          });
          await contact.save();
          contactsCount++;
        }
      }
      
      console.log(`MongoDB Seeding Success: Seeded ${seededCompanies.length} companies and ${contactsCount} contacts into cluster.`);
    } else {
      console.log('MongoDB: Database already contains data. Skipping initial seeding.');
    }
  } catch (err) {
    console.warn('MongoDB Seeding Failed:', err.message);
  }
};

const connectDB = async () => {
  try {
    // Set DNS servers to Google DNS to bypass local SRV lookup restrictions
    try {
      dns.setServers(['8.8.8.8', '8.8.4.4']);
    } catch (dnsErr) {
      console.warn('Failed to set custom DNS servers:', dnsErr.message);
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000 // 5 seconds timeout before throwing
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Auto-seed if database is empty
    await seedDbIfEmpty();
  } catch (error) {
    console.warn(`\n======================================================================`);
    console.warn(`[WARNING]: MongoDB connection failed. error: ${error.message}`);
    console.warn(`The server will run using a robust in-memory database fallback.`);
    console.warn(`======================================================================\n`);
  }
};

export default connectDB;
