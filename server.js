import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';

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
const PORT = process.env.PORT || 5000;

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not permitted by CORS`));
    },
    credentials: true,
  })
);

// Global rate limit
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Scrumpts Gifting API!',
    status: 'Server is running successfully 🚀',
    endpoints: {
      health: '/api/health',
      products: '/api/products',
      categories: '/api/categories',
      admin: '/api/admin',
      enquiries: '/api/enquiries',
      corporateEnquiries: '/api/corporate-enquiries',
      banners: '/api/banners',
      uploads: '/api/upload'
    },
    timestamp: new Date().toISOString()
  });
});

// Body parsing, cookies, sanitisation, logging
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(mongoSanitize());
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Serve uploaded product images from local disk
app.use('/uploads', express.static(UPLOADS_ROOT));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'Scrumpts Gifting API',
    status: 'ok',
    storageMode: 'local-disk',
    timestamp: new Date().toISOString(),
  });
});

// Mount routes
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/corporate-enquiries', corporateEnquiryRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/upload', uploadRoutes);

// Error handlers
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Scrumpts Gifting API listening on http://localhost:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start Scrumpts Gifting server:', err.message);
  process.exit(1);
});

export default app;
