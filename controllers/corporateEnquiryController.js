import CorporateEnquiry from '../models/CorporateEnquiry.js';
import { asyncHandler } from '../utils/helpers.js';

export const createCorporateEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await CorporateEnquiry.create(req.body);
  return res.status(201).json({
    success: true,
    message:
      'Thank you for your corporate gifting enquiry. Our specialist team will reach out with a tailored proposal.',
    enquiry,
  });
});

export const getCorporateEnquiries = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [corporateEnquiries, total] = await Promise.all([
    CorporateEnquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    CorporateEnquiry.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    corporateEnquiries,
    pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
  });
});

export const updateCorporateEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await CorporateEnquiry.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Corporate enquiry not found.' });
  }
  return res.status(200).json({
    success: true,
    message: 'Corporate enquiry updated.',
    enquiry,
  });
});
