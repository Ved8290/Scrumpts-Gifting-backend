import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 25 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 160 },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    productName: { type: String, default: '', trim: true, maxlength: 180 },
    productSku: { type: String, default: '', trim: true, maxlength: 60 },
    quantity: { type: Number, default: 10, min: 1, max: 100000 },
    eventType: { type: String, default: '', trim: true, maxlength: 120 },
    eventDate: { type: String, default: '', trim: true, maxlength: 60 },
    deliveryLocation: { type: String, default: '', trim: true, maxlength: 180 },
    personalisation: { type: String, default: '', trim: true, maxlength: 1000 },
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

export default mongoose.model('Enquiry', enquirySchema);
