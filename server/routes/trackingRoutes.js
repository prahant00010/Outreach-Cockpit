import express from 'express';
import { getOutreachLogs, syncLogsWithEazyreach, getDashboardStats } from '../controllers/trackingController.js';

const router = express.Router();

router.get('/logs', getOutreachLogs);
router.post('/sync', syncLogsWithEazyreach);
router.get('/stats', getDashboardStats);

export default router;
