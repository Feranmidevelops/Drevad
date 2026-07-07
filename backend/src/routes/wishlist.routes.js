import { Router } from 'express';
import * as wishlistController from '../controllers/wishlist.controller.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', wishlistController.list);
router.post('/', validateBody(wishlistController.addToWishlistSchema), wishlistController.add);
router.delete('/:productId', wishlistController.remove);

export default router;
