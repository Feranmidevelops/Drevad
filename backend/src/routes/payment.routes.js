import { Router } from 'express';
import * as paymentController from '../controllers/payment.controller.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.post('/initialize', validateBody(paymentController.initializeSchema), paymentController.initialize);
router.post('/verify', validateBody(paymentController.verifySchema), paymentController.verify);

export default router;
