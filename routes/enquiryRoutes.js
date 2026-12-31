import express from 'express';
import {
  createEnquiry,
  getEnquiries,
  getEnquiryById,
  updateEnquiryStatus,
  deleteEnquiry,
} from '../controllers/enquiryController.js';
import { protectAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { enquirySchema, enquiryStatusSchema } from '../utils/validators.js';

const router = express.Router();

router.post('/', validate(enquirySchema), createEnquiry);
router.get('/', protectAdmin, getEnquiries);
router.get('/:id', protectAdmin, getEnquiryById);
router.put('/:id', protectAdmin, validate(enquiryStatusSchema), updateEnquiryStatus);
router.delete('/:id', protectAdmin, deleteEnquiry);

export default router;
