import mongoose from 'mongoose';

const corporateEnquirySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true, maxlength: 180 },
    contactPerson: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 25 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 160 },
    quantity: { type: Number, required: true, min: 1, max: 100000 },
    budgetPerHamper: { type: String, default: '', trim: true, maxlength: 80 },
    productCategory: { type: String, default: '', trim: true, maxlength: 120 },
    eventOccasion: { type: String, default: '', trim: true, maxlength: 120 },
    eventDate: { type: String, default: '', trim: true, maxlength: 60 },
    deliveryCity: { type: String, required: true, trim: true, maxlength: 120 },
    logoRequired: { type: Boolean, default: false },
    logoUrl: { type: String, default: '', trim: true },
    brandingRequirements: { type: String, default: '', trim: true, maxlength: 1200 },
    message: { type: String, default: '', trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'In Discussion', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'New',
      index: true,
    },
    adminNotes: { type: String, default: '', trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

export default mongoose.model('CorporateEnquiry', corporateEnquirySchema);
