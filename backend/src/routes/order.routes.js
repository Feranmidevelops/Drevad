import { Router } from 'express';
import * as orderController from '../controllers/order.controller.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.post('/', validateBody(orderController.createOrderSchema), orderController.createOrder);
router.get('/', orderController.listMyOrders);
router.get('/:id', orderController.getMyOrder);
router.post('/:id/cancel', orderController.cancelMyOrder);

export default router;
