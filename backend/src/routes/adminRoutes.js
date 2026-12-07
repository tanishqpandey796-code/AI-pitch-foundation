import { Router } from 'express';
import { z } from 'zod';
import {
  approveWorker,
  cancelBookingAsAdmin,
  getDashboardStats,
  listAdminBookings,
  listCustomers,
  listReports,
  listWorkers,
  rejectWorker,
  requestWorkerDocuments,
  suspendWorker,
  updateCustomerStatus,
  updateReportStatus,
} from '../controllers/adminController.js';
import {
  createCategory,
  updateCategory,
  updateCategoryStatus,
} from '../controllers/categoryController.js';
import { getAdminPayments } from '../controllers/paymentController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { USER_ROLES } from '../constants/userRoles.js';
import {
  objectIdSchema,
  reasonRequiredSchema,
} from '../validators/bookingValidators.js';
import {
  adminCustomerStatusSchema,
  adminOptionalNoteSchema,
  adminReportStatusSchema,
  adminWorkerActionReasonSchema,
  categoryBodySchema,
  categoryStatusSchema,
} from '../validators/workerValidators.js';

const router = Router();
const idParamSchema = z.object({ id: objectIdSchema });

router.use(authenticate, authorizeRoles(USER_ROLES.ADMIN));

// Dashboard & Directory views
router.get('/dashboard', getDashboardStats);
router.get('/customers', listCustomers);
router.get('/workers', listWorkers);
router.get('/bookings', listAdminBookings);
router.get('/payments', getAdminPayments);
router.get('/reports', listReports);

// Customer management
router.patch(
  '/customers/:id/status',
  validate(idParamSchema, 'params'),
  validate(adminCustomerStatusSchema),
  updateCustomerStatus
);

// Worker verification & moderation
router.patch(
  '/workers/:id/approve',
  validate(idParamSchema, 'params'),
  validate(adminOptionalNoteSchema),
  approveWorker
);
router.patch(
  '/workers/:id/reject',
  validate(idParamSchema, 'params'),
  validate(adminWorkerActionReasonSchema),
  rejectWorker
);
router.patch(
  '/workers/:id/request-documents',
  validate(idParamSchema, 'params'),
  validate(adminWorkerActionReasonSchema),
  requestWorkerDocuments
);
router.patch(
  '/workers/:id/suspend',
  validate(idParamSchema, 'params'),
  validate(adminWorkerActionReasonSchema),
  suspendWorker
);

// Booking oversight
router.patch(
  '/bookings/:id/cancel',
  validate(idParamSchema, 'params'),
  validate(reasonRequiredSchema),
  cancelBookingAsAdmin
);

// Category management
router.post('/categories', validate(categoryBodySchema), createCategory);
router.put(
  '/categories/:id',
  validate(idParamSchema, 'params'),
  validate(categoryBodySchema),
  updateCategory
);
router.patch(
  '/categories/:id/status',
  validate(idParamSchema, 'params'),
  validate(categoryStatusSchema),
  updateCategoryStatus
);

// Reports & Complaints
router.patch(
  '/reports/:id/status',
  validate(idParamSchema, 'params'),
  validate(adminReportStatusSchema),
  updateReportStatus
);

export default router;
