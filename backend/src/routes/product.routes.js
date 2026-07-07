import { Router } from 'express';
import * as productController from '../controllers/product.controller.js';
import * as reviewController from '../controllers/review.controller.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Product/inventory management is sales_admin's lane, not finance_admin's.
const requireProductManager = requireRole('super_admin', 'sales_admin');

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
