import { Router } from 'express';
import multer from 'multer';
import { uploadProductImageHandler } from '../controllers/upload.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new Error('Only JPEG, PNG, WEBP, or GIF images are allowed'));
    }
    cb(null, true);
  },
});

const router = Router();

router.post(
  '/product-image',
  requireAuth,
  requireRole('super_admin', 'sales_admin'),
  (req, res, next) => {
    upload.single('image')(req, res, (err) => {
      if (err) return res.status(400).json({ error: err.message });
      next();
    });
  },
  uploadProductImageHandler
);

export default router;
