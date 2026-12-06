import { Router } from 'express';
import { z } from 'zod';
import {
  getOwnProfile,
  getWorkerById,
  listWorkers,
  updateAvailability,
  updateOwnProfile,
} from '../controllers/workerController.js';
import { listWorkerReviews } from '../controllers/reviewController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { USER_ROLES } from '../constants/userRoles.js';
import {
  updateAvailabilitySchema,
  updateWorkerProfileSchema,
} from '../validators/workerValidators.js';
import { objectIdSchema } from '../validators/bookingValidators.js';

const router = Router();
const idParamSchema = z.object({ id: objectIdSchema });

// Worker self-management routes (must precede /:id)
router.get(
  '/profile',
  authenticate,
  authorizeRoles(USER_ROLES.WORKER),
  getOwnProfile
);
router.put(
  '/profile',
  authenticate,
  authorizeRoles(USER_ROLES.WORKER),
  validate(updateWorkerProfileSchema),
  updateOwnProfile
);
router.put(
  '/availability',
  authenticate,
  authorizeRoles(USER_ROLES.WORKER),
  validate(updateAvailabilitySchema),
  updateAvailability
);

// Public / Customer worker search & detail routes
router.get('/', listWorkers);
router.get('/:id', validate(idParamSchema, 'params'), getWorkerById);
router.get(
  '/:id/reviews',
  validate(idParamSchema, 'params'),
  listWorkerReviews
);

export default router;
