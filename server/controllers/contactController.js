import Contact from '../models/Contact.js';
import Company from '../models/Company.js';
import * as prospeoService from '../services/prospeoService.js';
import mongoose from 'mongoose';
import { dbStore } from '../utils/inMemoryDb.js';

const isDbConnected = () => mongoose.connection.readyState === 1;

export const getCompanyContacts = async (req, res, next) => {
  try {
    const { companyId } = req.params;

    let company = null;
    if (isDbConnected()) {
      company = await Company.findById(companyId);
    } else {
      company = dbStore.companies.find((c) => c._id === companyId);
    }

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    const customApiKey = req.headers['x-prospeo-key'];
    const prospeoContacts = await prospeoService.findContacts(company.name, company.website, customApiKey);
    const savedContacts = [];

    if (isDbConnected()) {
      for (const con of prospeoContacts) {
        let contact = await Contact.findOne({ email: con.email });

        if (!contact) {
          contact = new Contact({
            company: company._id,
            name: con.name,
            designation: con.designation,
            email: con.email,
            prospeoId: con.prospeoId
          });
          await contact.save();
        } else {
          contact.company = company._id;
          contact.name = con.name;
          contact.designation = con.designation;
          contact.prospeoId = con.prospeoId || contact.prospeoId;
          await contact.save();
        }
        savedContacts.push(contact);
      }
    } else {
      for (const con of prospeoContacts) {
        let contact = dbStore.contacts.find((c) => c.email === con.email);

        if (!contact) {
          contact = {
            _id: `mem_con_${companyId}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            company: companyId,
            name: con.name,
            designation: con.designation,
            email: con.email,
            prospeoId: con.prospeoId,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          dbStore.contacts.push(contact);
        } else {
          contact.company = companyId;
          contact.name = con.name;
          contact.designation = con.designation;
          contact.prospeoId = con.prospeoId || contact.prospeoId;
        }
        savedContacts.push(contact);
      }
    }

    res.status(200).json({
      success: true,
      count: savedContacts.length,
      data: savedContacts
    });
  } catch (error) {
    next(error);
  }
};

export const getAllContacts = async (req, res, next) => {
  try {
    if (isDbConnected()) {
      const contacts = await Contact.find().populate('company').sort({ createdAt: -1 });
      res.status(200).json({
        success: true,
        data: contacts
      });
    } else {
      const populatedContacts = dbStore.contacts.map((con) => {
        const matchingCompany = dbStore.companies.find((comp) => comp._id === con.company);
        return {
          ...con,
          company: matchingCompany || null
        };
      });

      res.status(200).json({
        success: true,
        data: populatedContacts
      });
    }
  } catch (error) {
    next(error);
  }
};
