import express from 'express';
import { uploadImages, deleteImage } from '../controllers/uploadController.js';
import { protectAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/', protectAdmin, upload.array('images', 8), uploadImages);
router.delete('/', protectAdmin, deleteImage);

export default router;
