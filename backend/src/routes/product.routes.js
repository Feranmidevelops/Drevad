import { Router } from 'express';
import multer from 'multer';
import * as productController from '../controllers/product.controller.js';
import * as reviewController from '../controllers/review.controller.js';
import { importProducts } from '../controllers/productImport.controller.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Product/inventory management is sales_admin's lane, not finance_admin's.
const requireProductManager = requireRole('super_admin', 'sales_admin');
// CSV batch import can create hundreds of products/hit new SKUs in one call -
// kept to super_admin only, unlike day-to-day product editing above.
const requireSuperAdmin = requireRole('super_admin');

const ALLOWED_CSV_MIME_TYPES = new Set(['text/csv', 'application/vnd.ms-excel', 'application/octet-stream']);

const csvUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const looksLikeCsv = ALLOWED_CSV_MIME_TYPES.has(file.mimetype) || file.originalname.toLowerCase().endsWith('.csv');
    if (!looksLikeCsv) return cb(new Error('Only .csv files are allowed'));
    cb(null, true);
  },
});

router.get('/', productController.list);
router.get('/:id', productController.getOne);

router.get('/:id/reviews', reviewController.listForProduct);
router.post(
  '/:id/reviews',
  requireAuth,
  validateBody(reviewController.createReviewSchema),
  reviewController.create
);

router.post(
  '/bulk-delete',
  requireAuth,
  requireProductManager,
  validateBody(productController.bulkDeleteSchema),
  productController.bulkDelete
);
router.post(
  '/bulk-adjust-price',
  requireAuth,
  requireProductManager,
  validateBody(productController.bulkAdjustPriceSchema),
  productController.bulkAdjustPrice
);

router.post(
  '/import',
  requireAuth,
  requireSuperAdmin,
  (req, res, next) => {
    csvUpload.single('file')(req, res, (err) => {
      if (err) return res.status(400).json({ error: err.message });
      next();
    });
  },
  importProducts
);

router.post(
  '/',
  requireAuth,
  requireProductManager,
  validateBody(productController.createProductSchema),
  productController.create
);
router.put(
  '/:id',
  requireAuth,
  requireProductManager,
  validateBody(productController.updateProductSchema),
  productController.update
);
router.delete('/:id', requireAuth, requireProductManager, productController.remove);

export default router;
