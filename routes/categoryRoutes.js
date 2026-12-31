import express from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protectAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { categorySchema } from '../utils/validators.js';

const router = express.Router();

router.get('/', getCategories);
router.post('/', protectAdmin, validate(categorySchema), createCategory);
router.put('/:id', protectAdmin, validate(categorySchema.partial()), updateCategory);
router.delete('/:id', protectAdmin, deleteCategory);

export default router;
