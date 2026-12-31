import express from 'express';
import {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} from '../controllers/bannerController.js';
import { protectAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { bannerSchema } from '../utils/validators.js';

const router = express.Router();

router.get('/', getBanners);
router.post('/', protectAdmin, validate(bannerSchema), createBanner);
router.put('/:id', protectAdmin, validate(bannerSchema.partial()), updateBanner);
router.delete('/:id', protectAdmin, deleteBanner);

export default router;
