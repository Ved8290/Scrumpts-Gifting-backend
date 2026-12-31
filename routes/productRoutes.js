import express from 'express';
import {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protectAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { productSchema } from '../utils/validators.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/:slug', getProductBySlug);
router.post('/', protectAdmin, validate(productSchema), createProduct);
router.put('/:id', protectAdmin, validate(productSchema.partial()), updateProduct);
router.delete('/:id', protectAdmin, deleteProduct);

export default router;
