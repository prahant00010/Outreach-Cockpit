import Contact from '../models/Contact.js';
import OutreachCampaign from '../models/OutreachCampaign.js';
import EmailLog from '../models/EmailLog.js';
import * as openaiService from '../services/openaiService.js';
import * as brevoService from '../services/brevoService.js';
import mongoose from 'mongoose';
import { dbStore } from '../utils/inMemoryDb.js';

const isDbConnected = () => mongoose.connection.readyState === 1;

export const generateOutreachEmail = async (req, res, next) => {
  try {
    const { recipientName, designation, companyName, serviceOffering } = req.body;

    if (!recipientName || !companyName || !serviceOffering) {
      return res.status(400).json({
        success: false,
        message: 'Please provide recipientName, companyName, and serviceOffering.'
      });
    }

    const customApiKey = req.headers['x-openai-key'];
    const emailText = await openaiService.generateEmail(
      recipientName,
      designation || 'Decision Maker',
      companyName,
      serviceOffering,
      customApiKey
    );

    let subject = 'Partnership Opportunity';
    let body = emailText;

    const subjectMatch = emailText.match(/^Subject:\s*(.*)/i);
    if (subjectMatch) {
      subject = subjectMatch[1].trim();
      body = emailText.replace(/^Subject:\s*(.*)\n*/i, '').trim();
    }

    res.status(200).json({
      success: true,
      data: {
        subject,
        body
      }
    });
  } catch (error) {
    next(error);
  }
};

export const sendOutreachEmail = async (req, res, next) => {
  try {
    const { contactId, campaignName, serviceOffering, subject, body } = req.body;

    if (!contactId || !subject || !body) {
      return res.status(400).json({
        success: false,
        message: 'Please provide contactId, subject, and body.'
      });
    }

    let contact = null;
    if (isDbConnected()) {
      contact = await Contact.findById(contactId).populate('company');
    } else {
      const conObj = dbStore.contacts.find((c) => c._id === contactId);
      if (conObj) {
        contact = {
          ...conObj,
          company: dbStore.companies.find((comp) => comp._id === conObj.company)
        };
      }
    }

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    let campaign = null;
    if (campaignName && serviceOffering) {
      if (isDbConnected()) {
        campaign = await OutreachCampaign.findOne({ name: campaignName });
        if (!campaign) {
          campaign = new OutreachCampaign({
            name: campaignName,
            serviceOffering: serviceOffering
          });
          await campaign.save();
        }
      } else {
        campaign = dbStore.campaigns.find((c) => c.name === campaignName);
        if (!campaign) {
          campaign = {
            _id: `mem_camp_${Date.now()}`,
            name: campaignName,
            serviceOffering: serviceOffering,
            createdAt: new Date()
          };
          dbStore.campaigns.push(campaign);
        }
      }
    }

    const customApiKey = req.headers['x-brevo-key'];
    const sendResult = await brevoService.sendEmail(
      contact.email,
      contact.name,
      subject,
      body,
      customApiKey
    );

    let emailLog = null;
    if (isDbConnected()) {
      emailLog = new EmailLog({
        contact: contact._id,
        campaign: campaign ? campaign._id : undefined,
        subject: subject,
        body: body,
        status: sendResult.status,
        messageId: sendResult.messageId,
        sentAt: new Date()
      });
      await emailLog.save();
    } else {
      emailLog = {
        _id: `mem_log_${Date.now()}`,
        contact: {
          _id: contact._id,
          name: contact.name,
          email: contact.email,
          company: contact.company ? { _id: contact.company._id, name: contact.company.name } : null
        },
        campaign: campaign ? { _id: campaign._id, name: campaign.name } : null,
        subject: subject,
        body: body,
        status: sendResult.status,
        messageId: sendResult.messageId,
        sentAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      dbStore.logs.unshift(emailLog);
    }

    res.status(200).json({
      success: true,
      message: 'Email sent and logged successfully.',
      data: emailLog
    });
  } catch (error) {
    next(error);
  }
};
