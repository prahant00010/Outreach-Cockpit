import express from 'express';
import { getCompanyContacts, getAllContacts } from '../controllers/contactController.js';

const router = express.Router();

router.get('/company/:companyId', getCompanyContacts);
router.get('/', getAllContacts);

export default router;
