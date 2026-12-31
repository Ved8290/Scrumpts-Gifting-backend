import express from 'express';
import {
  createCorporateEnquiry,
  getCorporateEnquiries,
  updateCorporateEnquiry,
} from '../controllers/corporateEnquiryController.js';
import { protectAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { corporateEnquirySchema, enquiryStatusSchema } from '../utils/validators.js';

const router = express.Router();

router.post('/', validate(corporateEnquirySchema), createCorporateEnquiry);
router.get('/', protectAdmin, getCorporateEnquiries);
router.put('/:id', protectAdmin, validate(enquiryStatusSchema), updateCorporateEnquiry);

export default router;
