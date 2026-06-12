import express from 'express';
import { generateOutreachEmail, sendOutreachEmail } from '../controllers/emailController.js';

const router = express.Router();

router.post('/generate', generateOutreachEmail);
router.post('/send', sendOutreachEmail);

export default router;
