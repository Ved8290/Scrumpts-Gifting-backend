import Enquiry from '../models/Enquiry.js';
import { asyncHandler } from '../utils/helpers.js';

export const createEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.create(req.body);
  return res.status(201).json({
    success: true,
    message: 'Thank you for your enquiry. Our gifting team will connect with you shortly.',
    enquiry,
  });
});

export const getEnquiries = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [enquiries, total] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    Enquiry.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    enquiries,
    pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
  });
});

export const getEnquiryById = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id).lean();
  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Enquiry not found.' });
  }
  return res.status(200).json({ success: true, enquiry });
});

export const updateEnquiryStatus = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Enquiry not found.' });
  }
  return res.status(200).json({
    success: true,
    message: 'Enquiry status updated.',
    enquiry,
  });
});

export const deleteEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Enquiry not found.' });
  }
  return res.status(200).json({ success: true, message: 'Enquiry deleted.' });
});
