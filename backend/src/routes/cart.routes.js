import { Router } from 'express';
import * as cartController from '../controllers/cart.controller.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', cartController.getCart);
router.post('/', validateBody(cartController.addItemSchema), cartController.addItem);
router.patch('/:id', validateBody(cartController.updateItemSchema), cartController.updateItem);
router.delete('/:id', cartController.removeItem);

export default router;
