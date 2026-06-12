import Company from '../models/Company.js';
import * as oceanService from '../services/oceanService.js';
import mongoose from 'mongoose';
import { dbStore } from '../utils/inMemoryDb.js';

const isDbConnected = () => mongoose.connection.readyState === 1;

export const discoverCompanies = async (req, res, next) => {
  try {
    const { industry, location, employeeCount } = req.body;

    const customApiKey = req.headers['x-ocean-key'];
    const discoveredList = await oceanService.searchCompanies(industry, location, employeeCount, customApiKey);
    const savedCompanies = [];

    if (isDbConnected()) {
      for (const comp of discoveredList) {
        let company = await Company.findOne({
          $or: [
            { oceanId: comp.oceanId },
            { website: comp.website }
          ]
        });

        if (!company) {
          company = new Company({
            name: comp.name,
            website: comp.website,
            industry: comp.industry,
            location: comp.location,
            employeeCount: comp.employeeCount,
            oceanId: comp.oceanId
          });
          await company.save();
        } else {
          company.name = comp.name;
          company.industry = comp.industry || company.industry;
          company.location = comp.location || company.location;
          company.employeeCount = comp.employeeCount || company.employeeCount;
          await company.save();
        }
        savedCompanies.push(company);
      }
    } else {
      for (const comp of discoveredList) {
        let company = dbStore.companies.find(
          (c) => c.oceanId === comp.oceanId || c.website === comp.website
        );

        if (!company) {
          company = {
            _id: `mem_co_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            name: comp.name,
            website: comp.website,
            industry: comp.industry,
            location: comp.location,
            employeeCount: comp.employeeCount,
            oceanId: comp.oceanId,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          dbStore.companies.unshift(company);
        }
        savedCompanies.push(company);
      }
    }

    res.status(200).json({
      success: true,
      count: savedCompanies.length,
      data: savedCompanies
    });
  } catch (error) {
    next(error);
  }
};

export const getAllCompanies = async (req, res, next) => {
  try {
    if (isDbConnected()) {
      const companies = await Company.find().sort({ createdAt: -1 });
      res.status(200).json({
        success: true,
        data: companies
      });
    } else {
      res.status(200).json({
        success: true,
        data: dbStore.companies
      });
    }
  } catch (error) {
    next(error);
  }
};
