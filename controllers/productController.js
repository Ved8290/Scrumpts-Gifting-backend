import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { asyncHandler, slugify } from '../utils/helpers.js';

const buildCategoryMaps = (allCategories) => {
  const byId = new Map(allCategories.map((c) => [String(c._id), c]));
  const byName = new Map(allCategories.map((c) => [c.name.toLowerCase(), c]));
  return { byId, byName };
};

const attachCategory = (product, maps) => {
  const rawCat = product.category ? String(product.category) : '';
  const matched = maps.byId.get(rawCat) || maps.byName.get(rawCat.toLowerCase());
  return {
    ...product,
    category: matched || (rawCat ? { _id: rawCat, name: rawCat, slug: slugify(rawCat) } : null),
  };
};

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    featured,
    includeInactive,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {};

  if (includeInactive !== 'true') {
    filter.isActive = true;
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  if (category && category !== 'all') {
    if (String(category).match(/^[0-9a-fA-F]{24}$/)) {
      filter.category = category;
    } else {
      const catDoc = await Category.findOne({ slug: String(category).toLowerCase() });
      if (catDoc) {
        filter.category = catDoc._id;
      } else {
        return res.status(200).json({
          success: true,
          products: [],
          pagination: { total: 0, page: Number(page), limit: Number(limit), totalPages: 0 },
        });
      }
    }
  }

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (search && String(search).trim()) {
    const safeRegex = new RegExp(
      String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
    filter.$or = [
      { name: safeRegex },
      { sku: safeRegex },
      { description: safeRegex },
      { contents: safeRegex },
    ];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    name_asc: { name: 1 },
    featured: { isFeatured: -1, createdAt: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [rawProducts, total, allCategories] = await Promise.all([
    Product.find(filter)
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
    Category.find().select('name slug').lean(),
  ]);

  const maps = buildCategoryMaps(allCategories);
  const products = rawProducts.map((p) => attachCategory(p, maps));

  return res.status(200).json({
    success: true,
    products,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const rawProduct = await Product.findOne({ slug: slug.toLowerCase() }).lean();

  if (!rawProduct) {
    return res.status(404).json({
      success: false,
      message: 'Product not found.',
    });
  }

  const allCategories = await Category.find().select('name slug description').lean();
  const maps = buildCategoryMaps(allCategories);
  const product = attachCategory(rawProduct, maps);

  const relatedFilter = {
    _id: { $ne: rawProduct._id },
    isActive: true,
  };
  if (product.category?._id && mongoose.Types.ObjectId.isValid(String(product.category._id))) {
    relatedFilter.category = product.category._id;
  }

  const rawRelated = await Product.find(relatedFilter).limit(4).lean();
  const relatedProducts = rawRelated.map((p) => attachCategory(p, maps));

  return res.status(200).json({
    success: true,
    product,
    relatedProducts,
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  payload.slug = payload.slug ? slugify(payload.slug) : slugify(payload.name);
  if (payload.sku === '' || payload.sku === undefined) {
    payload.sku = null;
  }

  const categoryExists = await Category.findById(payload.category);
  if (!categoryExists) {
    return res.status(400).json({
      success: false,
      message: 'Selected category does not exist.',
    });
  }

  const product = await Product.create(payload);
  await product.populate('category', 'name slug');

  return res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    product,
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const payload = { ...req.body };

  if (payload.slug) payload.slug = slugify(payload.slug);
  if (payload.sku === '') payload.sku = null;

  if (payload.category) {
    const categoryExists = await Category.findById(payload.category);
    if (!categoryExists) {
      return res.status(400).json({
        success: false,
        message: 'Selected category does not exist.',
      });
    }
  }

  const product = await Product.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).populate('category', 'name slug');

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found.',
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    product,
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const product = await Product.findByIdAndDelete(id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found.',
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Product deleted successfully.',
  });
});
