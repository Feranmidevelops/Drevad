import { Router } from 'express';
import * as couponController from '../controllers/coupon.controller.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

// Any signed-in shopper can preview a coupon against their own cart.
router.post('/validate', validateBody(couponController.validateCouponSchema), couponController.validate);

// Coupons are both a sales tool and a financial matter - sales_admin and
// finance_admin can both manage them; only product/inventory stays sales-only.
router.get('/', requireRole('super_admin', 'sales_admin', 'finance_admin'), couponController.list);
router.post(
  '/',
  requireRole('super_admin', 'sales_admin', 'finance_admin'),
  validateBody(couponController.createCouponSchema),
  couponController.create
);
router.put(
  '/:id',
  requireRole('super_admin', 'sales_admin', 'finance_admin'),
  validateBody(couponController.updateCouponSchema),
  couponController.update
);
router.delete('/:id', requireRole('super_admin', 'sales_admin', 'finance_admin'), couponController.remove);

export default router;
