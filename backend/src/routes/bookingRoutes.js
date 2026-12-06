import { Router } from 'express';
import { z } from 'zod';
import {
  acceptBooking,
  cancelBooking,
  completeBooking,
  confirmBooking,
  createBooking,
  getBookingById,
  listBookings,
  listWorkerRequests,
  rejectBooking,
  startBooking,
} from '../controllers/bookingController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { USER_ROLES } from '../constants/userRoles.js';
import {
  completeBookingSchema,
  createBookingSchema,
  objectIdSchema,
  reasonRequiredSchema,
} from '../validators/bookingValidators.js';

const idParamSchema = z.object({ id: objectIdSchema });

const bookingRouter = Router();
bookingRouter.use(authenticate);

bookingRouter.post(
  '/',
  authorizeRoles(USER_ROLES.CUSTOMER),
  validate(createBookingSchema),
  createBooking
);
bookingRouter.get(
  '/',
  authorizeRoles(USER_ROLES.CUSTOMER, USER_ROLES.WORKER, USER_ROLES.ADMIN),
  listBookings
);
bookingRouter.get('/:id', validate(idParamSchema, 'params'), getBookingById);
bookingRouter.patch(
  '/:id/confirm',
  authorizeRoles(USER_ROLES.CUSTOMER),
  validate(idParamSchema, 'params'),
  confirmBooking
);
bookingRouter.patch(
  '/:id/cancel',
  validate(idParamSchema, 'params'),
  validate(reasonRequiredSchema),
  cancelBooking
);

export const workerBookingRouter = Router();
workerBookingRouter.use(authenticate, authorizeRoles(USER_ROLES.WORKER));

workerBookingRouter.get('/requests', listWorkerRequests);
workerBookingRouter.patch(
  '/:id/accept',
  validate(idParamSchema, 'params'),
  acceptBooking
);
workerBookingRouter.patch(
  '/:id/reject',
  validate(idParamSchema, 'params'),
  validate(reasonRequiredSchema),
  rejectBooking
);
workerBookingRouter.patch(
  '/:id/start',
  validate(idParamSchema, 'params'),
  startBooking
);
workerBookingRouter.patch(
  '/:id/complete',
  validate(idParamSchema, 'params'),
  validate(completeBookingSchema),
  completeBooking
);

export default bookingRouter;
