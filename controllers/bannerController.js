import Banner from '../models/Banner.js';
import { asyncHandler } from '../utils/helpers.js';

export const getBanners = asyncHandler(async (req, res) => {
  const { placement, includeInactive } = req.query;
  const filter = {};
  if (placement) filter.placement = placement;
  if (includeInactive !== 'true') filter.isActive = true;

  const banners = await Banner.find(filter).sort({ displayOrder: 1, createdAt: -1 }).lean();
  return res.status(200).json({ success: true, banners });
});

export const createBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.create(req.body);
  return res.status(201).json({ success: true, message: 'Banner created.', banner });
});

export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!banner) {
    return res.status(404).json({ success: false, message: 'Banner not found.' });
  }
  return res.status(200).json({ success: true, message: 'Banner updated.', banner });
});

export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id);
  if (!banner) {
    return res.status(404).json({ success: false, message: 'Banner not found.' });
  }
  return res.status(200).json({ success: true, message: 'Banner deleted.' });
});
