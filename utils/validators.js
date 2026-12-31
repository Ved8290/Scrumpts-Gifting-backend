import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const categorySchema = z.object({
  name: z.string().min(2, 'Category name is required').max(120),
  slug: z.string().min(2).max(140).optional(),
  description: z.string().max(600).optional().default(''),
  image: z.string().max(500).optional().default(''),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const productSchema = z.object({
  name: z.string().min(2, 'Product name is required').max(180),
  slug: z.string().min(2).max(200).optional(),
  sku: z.string().max(60).nullable().optional(),
  category: z.string().min(1, 'Category ID is required'),
  price: z.coerce.number().min(0, 'Price must be 0 or greater'),
  description: z.string().max(2000).optional().default(''),
  contents: z.array(z.string().min(1)).optional().default([]),
  dimensions: z.string().max(180).optional().default(''),
  images: z.array(z.string().min(1)).optional().default([]),
  gstPercentage: z.coerce.number().min(0).max(28).optional().default(5),
  gstIncluded: z.boolean().optional().default(false),
  deliveryCharges: z.string().max(180).optional().default('Extra as per location'),
  customisable: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  isAvailable: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
  source: z.string().max(120).optional().default('Admin Added'),
  needsVerification: z.boolean().optional().default(false),
  verificationNotes: z.string().max(500).optional().default(''),
});

export const enquirySchema = z.object({
  customerName: z.string().min(2, 'Name is required').max(120),
  phone: z.string().min(8, 'Valid phone number is required').max(25),
  email: z.string().email('Valid email address is required').max(160),
  productId: z.string().nullable().optional(),
  productName: z.string().max(180).optional().default(''),
  productSku: z.string().max(60).optional().default(''),
  quantity: z.coerce.number().int().min(1).max(100000).optional().default(10),
  eventType: z.string().max(120).optional().default(''),
  eventDate: z.string().max(60).optional().default(''),
  deliveryLocation: z.string().max(180).optional().default(''),
  personalisation: z.string().max(1000).optional().default(''),
  message: z.string().max(2000).optional().default(''),
});

export const enquiryStatusSchema = z.object({
  status: z.enum(['New', 'Contacted', 'In Discussion', 'Confirmed', 'Completed', 'Cancelled']),
  adminNotes: z.string().max(2000).optional(),
});

export const corporateEnquirySchema = z.object({
  companyName: z.string().min(2, 'Company name is required').max(180),
  contactPerson: z.string().min(2, 'Contact person is required').max(120),
  phone: z.string().min(8, 'Valid phone number is required').max(25),
  email: z.string().email('Valid email address is required').max(160),
  quantity: z.coerce.number().int().min(1, 'Quantity is required').max(100000),
  budgetPerHamper: z.string().max(80).optional().default(''),
  productCategory: z.string().max(120).optional().default(''),
  eventOccasion: z.string().max(120).optional().default(''),
  eventDate: z.string().max(60).optional().default(''),
  deliveryCity: z.string().min(2, 'Delivery city is required').max(120),
  logoRequired: z.boolean().optional().default(false),
  logoUrl: z.string().max(500).optional().default(''),
  brandingRequirements: z.string().max(1200).optional().default(''),
  message: z.string().max(2000).optional().default(''),
});

export const bannerSchema = z.object({
  title: z.string().min(2, 'Banner title is required').max(180),
  subtitle: z.string().max(400).optional().default(''),
  image: z.string().min(1, 'Banner image URL is required').max(500),
  ctaLabel: z.string().max(80).optional().default('Explore Our Collection'),
  ctaLink: z.string().max(240).optional().default('/products'),
  placement: z.enum(['hero', 'corporate', 'occasion', 'customised']).optional().default('hero'),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
});
