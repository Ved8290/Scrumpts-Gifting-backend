import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { asyncHandler } from '../utils/helpers.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

export const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
  if (!admin || !admin.isActive) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    });
  }

  const isMatch = await admin.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    });
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signToken(admin._id);
  res.cookie('scrumpts_token', token, cookieOptions());

  return res.status(200).json({
    success: true,
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      lastLoginAt: admin.lastLoginAt,
    },
  });
});

export const getAdminProfile = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      lastLoginAt: req.admin.lastLoginAt,
    },
  });
});

export const logoutAdmin = asyncHandler(async (req, res) => {
  res.clearCookie('scrumpts_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  });
  return res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
});

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalProducts, activeProducts, featuredProducts, totalCategories, flaggedProducts] =
    await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isFeatured: true, isActive: true }),
      Category.countDocuments({ isActive: true }),
      Product.countDocuments({ needsVerification: true }),
    ]);

  return res.status(200).json({
    success: true,
    stats: {
      totalProducts,
      activeProducts,
      featuredProducts,
      totalCategories,
      flaggedProducts,
    },
  });
});
