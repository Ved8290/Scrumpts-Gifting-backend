
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';

import connectDB from './config/db.js';
import { UPLOADS_ROOT } from './middleware/upload.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import corporateEnquiryRoutes from './routes/corporateEnquiryRoutes.js';
import bannerRoutes from './routes/bannerRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

dotenv.config();

const app = express();

// ==========================================
// SECURITY HEADERS
// ==========================================

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: 'cross-origin',
    },
  })
);

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = (
  process.env.CLIENT_URL ||
  'http://localhost:5173,https://scrumpts-gifting.vercel.app'
)
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''));

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/$/, '');

      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      console.error('CORS blocked origin:', origin);

      return callback(
        new Error(`Origin ${origin} not permitted by CORS`)
      );
    },
    credentials: true,
    methods: [
      'GET',
      'POST',
      'PUT',
      'PATCH',
      'DELETE',
      'OPTIONS',
    ],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
    ],
  })
);

// ==========================================
// RATE LIMITING
// ==========================================

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests. Please try again later.',
    },
  })
);

// ==========================================
// BODY PARSING
// ==========================================

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

// MongoDB sanitization
app.use((req, res, next) => {
  mongoSanitize()(req, res, next);
});

// ==========================================
// WELCOME ROUTE
// ==========================================

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Scrumpts Gifting API!',
    status: 'Server is running successfully',
    endpoints: {
      health: '/api/health',
      products: '/api/products',
      categories: '/api/categories',
      admin: '/api/admin',
      enquiries: '/api/enquiries',
      corporateEnquiries: '/api/corporate-enquiries',
      banners: '/api/banners',
      uploads: '/api/upload',
    },
    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// DATABASE CONNECTION MIDDLEWARE
// ==========================================

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('MongoDB connection failed:', error);

    return res.status(503).json({
      success: false,
      message: 'Database connection failed',
      ...(process.env.NODE_ENV === 'development' && {
        error: error.message,
      }),
    });
  }
});

// ==========================================
// STATIC UPLOADS
// ==========================================

// Note: Vercel serverless filesystem is not persistent.
// Use Cloudinary or another persistent storage service
// for production uploads.

app.use('/uploads', express.static(UPLOADS_ROOT));

// ==========================================
// HEALTH CHECK
// ==========================================

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'Scrumpts Gifting API',
    status: 'ok',
    database: 'connected',
    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// API ROUTES
// ==========================================

app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/corporate-enquiries', corporateEnquiryRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/upload', uploadRoutes);

// ==========================================
// NOT FOUND HANDLER
// ==========================================

app.use(notFound);

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use(errorHandler);

// ==========================================
// EXPORT APP FOR VERCEL
// ==========================================

export default app;
