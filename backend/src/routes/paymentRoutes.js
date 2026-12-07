import { Router } from 'express';
import {
  confirmCashCollection,
  createRazorpayOrder,
  fetchPaymentByBooking,
  fetchPaymentById,
  selectCashPayment,
  verifyRazorpayPayment,
} from '../controllers/paymentController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { USER_ROLES } from '../constants/userRoles.js';
import {
  bookingIdParamSchema,
  createRazorpayOrderSchema,
  paymentIdParamSchema,
  verifyRazorpayPaymentSchema,
} from '../validators/paymentValidators.js';

const router = Router();

router.use(authenticate);

router.post(
  '/razorpay/order',
  authorizeRoles(USER_ROLES.CUSTOMER),
  validate(createRazorpayOrderSchema),
  createRazorpayOrder
);

router.post(
  '/razorpay/verify',
  authorizeRoles(USER_ROLES.CUSTOMER),
  validate(verifyRazorpayPaymentSchema),
  verifyRazorpayPayment
);

router.post(
  '/booking/:bookingId/cash',
  authorizeRoles(USER_ROLES.CUSTOMER),
  validate(bookingIdParamSchema, 'params'),
  selectCashPayment
);

router.patch(
  '/:paymentId/cash-collected',
  authorizeRoles(USER_ROLES.WORKER, USER_ROLES.ADMIN),
  validate(paymentIdParamSchema, 'params'),
  confirmCashCollection
);

router.get(
  '/booking/:bookingId',
  authorizeRoles(USER_ROLES.CUSTOMER, USER_ROLES.WORKER, USER_ROLES.ADMIN),
  validate(bookingIdParamSchema, 'params'),
  fetchPaymentByBooking
);

router.get(
  '/:paymentId',
  authorizeRoles(USER_ROLES.CUSTOMER, USER_ROLES.WORKER, USER_ROLES.ADMIN),
  validate(paymentIdParamSchema, 'params'),
  fetchPaymentById
);

export default router;
