import express from 'express';
import { discoverCompanies, getAllCompanies } from '../controllers/companyController.js';

const router = express.Router();

router.post('/search', discoverCompanies);
router.get('/', getAllCompanies);

export default router;
