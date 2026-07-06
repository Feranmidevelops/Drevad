import { Router } from 'express';
import {
  createInvite,
  listInvites,
  acceptInvite,
  createInviteSchema,
  acceptInviteSchema,
} from '../controllers/admin.controller.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth, requireSuperAdmin } from '../middleware/auth.js';

const router = Router();

// Public - used by the invitee, who has no account/token yet.
router.post('/invites/accept', validateBody(acceptInviteSchema), acceptInvite);

// Super admin only.
router.post('/invites', requireAuth, requireSuperAdmin, validateBody(createInviteSchema), createInvite);
router.get('/invites', requireAuth, requireSuperAdmin, listInvites);

// Placeholder for the category-scoped product management endpoints
// (accessible to any admin role: super_admin, sales_admin, finance_admin).
// router.use('/products', requireAuth, requireAdmin, adminProductRoutes);

export default router;
