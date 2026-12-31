import mongoose from 'mongoose';

const websiteSettingSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'default', immutable: true },
    businessName: { type: String, default: 'SCRUMPTS GIFTING' },
    tagline: { type: String, default: 'Thoughtfully Curated. Beautifully Gifted.' },
    phone: { type: String, default: '+91 8591356439' },
    whatsappNumber: { type: String, default: '918591356439' },
    instagramHandle: { type: String, default: '@Scrumpts_official' },
    instagramUrl: { type: String, default: 'https://www.instagram.com/scrumpts_official/' },
    location: { type: String, default: 'Seawoods, Navi Mumbai, Maharashtra, India' },
    moqBulkOrders: { type: Number, default: 10 },
    gstPercentage: { type: Number, default: 5 },
    advancePaymentPercentage: { type: Number, default: 50 },
    productQualityNote: { type: String, default: '100% eggless and alcohol-free' },
  },
  { timestamps: true }
);

export default mongoose.model('WebsiteSetting', websiteSettingSchema);
