import { uploadProductImage } from '../services/storage.service.js';

export async function uploadProductImageHandler(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image file provided' });
    const url = await uploadProductImage(req.file.buffer, req.file.mimetype, req.file.originalname);
    res.status(201).json({ url });
  } catch (err) {
    next(err);
  }
}
