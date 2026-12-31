import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    subtitle: { type: String, default: '', trim: true, maxlength: 400 },
    image: { type: String, required: true, trim: true },
    ctaLabel: { type: String, default: 'Explore Our Collection', trim: true, maxlength: 80 },
    ctaLink: { type: String, default: '/products', trim: true, maxlength: 240 },
    placement: {
      type: String,
      enum: ['hero', 'corporate', 'occasion', 'customised'],
      default: 'hero',
      index: true,
    },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('Banner', bannerSchema);
