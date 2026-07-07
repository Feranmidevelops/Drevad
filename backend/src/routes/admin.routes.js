import { Router } from 'express';
import {
  createInvite,
  listInvites,
  acceptInvite,
  createInviteSchema,
  acceptInviteSchema,
} from '../controllers/admin.controller.js';
import * as orderController from '../controllers/order.controller.js';
import * as analyticsController from '../controllers/analytics.controller.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth, requireAdmin, requireRole, requireSuperAdmin } from '../middleware/auth.js';

const router = Router();

// Public - used by the invitee, who has no account/token yet.
router.post('/invites/accept', validateBody(acceptInviteSchema), acceptInvite);

// Super admin only.
router.post('/invites', requireAuth, requireSuperAdmin, validateBody(createInviteSchema), createInvite);
router.get('/invites', requireAuth, requireSuperAdmin, listInvites);

// Any admin role can view orders; only super_admin/sales_admin fulfill them
// (finance_admin is read-only here - they see totals for reporting, not ops).
router.get('/orders', requireAuth, requireAdmin, orderController.listAllOrders);
router.patch(
  '/orders/:id/status',
  requireAuth,
  requireRole('super_admin', 'sales_admin'),
  validateBody(orderController.updateStatusSchema),
  orderController.updateStatus
);

// Revenue/analytics is finance's lane (plus super_admin).
router.get('/analytics', requireAuth, requireRole('super_admin', 'finance_admin'), analyticsController.getDashboard);

export default router;
