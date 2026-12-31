import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  loginAdmin,
  getAdminProfile,
  logoutAdmin,
  getDashboardStats,
} from '../controllers/adminController.js';
import { protectAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema } from '../utils/validators.js';

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: {
    success: false,
    message: 'Too many sign-in attempts. Please wait 15 minutes and try again.',
  },
});

router.post('/login', loginLimiter, validate(loginSchema), loginAdmin);
router.get('/profile', protectAdmin, getAdminProfile);
router.get('/stats', protectAdmin, getDashboardStats);
router.post('/logout', logoutAdmin);

export default router;
