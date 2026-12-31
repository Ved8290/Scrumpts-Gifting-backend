import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { asyncHandler, slugify } from '../utils/helpers.js';

export const getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.includeInactive === 'true';
  const filter = includeInactive ? {} : { isActive: true };

  const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 }).lean();

  const counts = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const enriched = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(String(cat._id)) || 0,
  }));

  return res.status(200).json({
    success: true,
    categories: enriched,
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  payload.slug = payload.slug ? slugify(payload.slug) : slugify(payload.name);

  const category = await Category.create(payload);
  return res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category,
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.slug) payload.slug = slugify(payload.slug);

  const category = await Category.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found.',
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    category,
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const linkedProducts = await Product.countDocuments({ category: req.params.id });
  if (linkedProducts > 0) {
    return res.status(409).json({
      success: false,
      message: `Cannot delete category while ${linkedProducts} product(s) are assigned to it.`,
    });
  }

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found.',
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Category deleted successfully.',
  });
});
