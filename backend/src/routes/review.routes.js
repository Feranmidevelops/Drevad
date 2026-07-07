import { Router } from 'express';
import * as reviewController from '../controllers/review.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.delete('/:reviewId', requireAuth, reviewController.remove);

export default router;
