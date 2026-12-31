import fs from 'fs';
import path from 'path';
import { UPLOADS_ROOT } from '../middleware/upload.js';
import { asyncHandler } from '../utils/helpers.js';

export const uploadImages = asyncHandler(async (req, res) => {
  const files = req.files || (req.file ? [req.file] : []);
  if (!files.length) {
    return res.status(400).json({
      success: false,
      message: 'Please attach at least one image file (JPEG, PNG, or WebP).',
    });
  }

  const images = files.map((file) => ({
    url: `/uploads/products/${file.filename}`,
    filename: file.filename,
    size: file.size,
    mimetype: file.mimetype,
  }));

  return res.status(201).json({
    success: true,
    message: `${images.length} image(s) uploaded to server storage.`,
    images,
  });
});

export const deleteImage = asyncHandler(async (req, res) => {
  const { url } = req.body;
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ success: false, message: 'Image URL is required.' });
  }

  if (!url.startsWith('/uploads/products/')) {
    return res.status(200).json({
      success: true,
      skipped: true,
      message: 'Only uploaded files inside /uploads/products/ can be removed from disk.',
    });
  }

  const filename = path.basename(url);
  const targetPath = path.resolve(UPLOADS_ROOT, 'products', filename);
  const safeBase = path.resolve(UPLOADS_ROOT, 'products');

  if (!targetPath.startsWith(safeBase + path.sep)) {
    return res.status(400).json({ success: false, message: 'Invalid image path.' });
  }

  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
    return res.status(200).json({ success: true, message: 'Image deleted from server storage.' });
  }

  return res.status(404).json({ success: false, message: 'Image file not found on server.' });
});
