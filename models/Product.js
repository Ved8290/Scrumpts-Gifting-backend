import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 180,
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    sku: {
      type: String,
      default: null,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
      index: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
      index: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000,
    },
    contents: {
      type: [String],
      default: [],
    },
    dimensions: {
      type: String,
      default: '',
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    gstPercentage: {
      type: Number,
      default: 5,
      min: 0,
      max: 28,
    },
    gstIncluded: {
      type: Boolean,
      default: false,
    },
    deliveryCharges: {
      type: String,
      default: 'Extra as per location',
      trim: true,
    },
    customisable: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    source: {
      type: String,
      default: 'Admin Added',
      trim: true,
    },
    needsVerification: {
      type: Boolean,
      default: false,
    },
    verificationNotes: {
      type: String,
      default: '',
      trim: true,
    },
    isIllustrativeImage: {
      type: Boolean,
      default: true,
    },
    imageNote: {
      type: String,
      default: 'AI-generated luxury illustrative representation styled around verified catalogue contents.',
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', sku: 'text', contents: 'text' });

export default mongoose.model('Product', productSchema);
