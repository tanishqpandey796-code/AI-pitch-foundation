import { Router } from 'express';
import { createReview } from '../controllers/reviewController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { USER_ROLES } from '../constants/userRoles.js';
import { createReviewSchema } from '../validators/bookingValidators.js';

const router = Router();

router.post(
  '/',
  authenticate,
  authorizeRoles(USER_ROLES.CUSTOMER),
  validate(createReviewSchema),
  createReview
);

export default router;
