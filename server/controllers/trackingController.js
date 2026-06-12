import EmailLog from '../models/EmailLog.js';
import * as eazyreachService from '../services/eazyreachService.js';
import mongoose from 'mongoose';
import { dbStore } from '../utils/inMemoryDb.js';

const isDbConnected = () => mongoose.connection.readyState === 1;

export const getOutreachLogs = async (req, res, next) => {
  try {
    if (isDbConnected()) {
      const logs = await EmailLog.find()
        .populate({
          path: 'contact',
          populate: { path: 'company' }
        })
        .populate('campaign')
        .sort({ sentAt: -1 });

      res.status(200).json({
        success: true,
        data: logs
      });
    } else {
      res.status(200).json({
        success: true,
        data: dbStore.logs
      });
    }
  } catch (error) {
    next(error);
  }
};

export const syncLogsWithEazyreach = async (req, res, next) => {
  try {
    let updatedCount = 0;
    const customApiKey = req.headers['x-eazyreach-key'];

    if (isDbConnected()) {
      const activeLogs = await EmailLog.find({
        status: { $in: ['sent', 'delivered', 'pending_followup'] }
      });

      for (const log of activeLogs) {
        if (log.messageId) {
          const trackingInfo = await eazyreachService.fetchTrackingStatus(log.messageId, customApiKey);
          
          if (trackingInfo && trackingInfo.status !== log.status) {
            log.status = trackingInfo.status;
            if (trackingInfo.openedAt) {
              log.openedAt = trackingInfo.openedAt;
            }
            await log.save();
            updatedCount++;
          }
        }
      }
    } else {
      for (const log of dbStore.logs) {
        if (['sent', 'delivered', 'pending_followup'].includes(log.status)) {
          const trackingInfo = await eazyreachService.fetchTrackingStatus(log.messageId, customApiKey);
          if (trackingInfo && trackingInfo.status !== log.status) {
            log.status = trackingInfo.status;
            updatedCount++;
          }
        }
      }
    }

    res.status(200).json({
      success: true,
      message: `Synchronized statuses. Updated ${updatedCount} logs.`,
      updatedCount
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    let sentCount = 0;
    let deliveredCount = 0;
    let openedCount = 0;
    let pendingFollowupCount = 0;
    let totalContactsCount = 0;

    if (isDbConnected()) {
      const Contact = mongoose.model('Contact');
      sentCount = await EmailLog.countDocuments();
      deliveredCount = await EmailLog.countDocuments({ status: { $in: ['delivered', 'opened'] } });
      openedCount = await EmailLog.countDocuments({ status: 'opened' });
      pendingFollowupCount = await EmailLog.countDocuments({ status: 'pending_followup' });
      totalContactsCount = await Contact.countDocuments();
    } else {
      sentCount = dbStore.logs.length;
      deliveredCount = dbStore.logs.filter((l) => ['delivered', 'opened'].includes(l.status)).length;
      openedCount = dbStore.logs.filter((l) => l.status === 'opened').length;
      pendingFollowupCount = dbStore.logs.filter((l) => l.status === 'pending_followup').length;
      totalContactsCount = dbStore.contacts.length;
    }

    const customApiKey = req.headers['x-eazyreach-key'];
    const serviceStats = await eazyreachService.getAggregatedStats(customApiKey);

    res.status(200).json({
      success: true,
      data: {
        sent: sentCount,
        delivered: deliveredCount,
        opened: openedCount,
        pendingFollowup: pendingFollowupCount,
        totalContacts: totalContactsCount,
        staleContacts: serviceStats.staleContactsPercent,
        missingEmails: serviceStats.missingEmailsPercent,
        missingPhones: serviceStats.missingPhonesPercent
      }
    });
  } catch (error) {
    next(error);
  }
};
