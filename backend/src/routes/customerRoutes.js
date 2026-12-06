import { Router } from 'express';
import { z } from 'zod';
import {
  createAddress,
  deleteAddress,
  getCustomerProfile,
  listAddresses,
  updateAddress,
  updateCustomerProfile,
} from '../controllers/customerController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { USER_ROLES } from '../constants/userRoles.js';
import {
  addressSchema,
  updateCustomerProfileSchema,
} from '../validators/authValidators.js';
import { objectIdSchema } from '../validators/bookingValidators.js';

const idParamSchema = z.object({ id: objectIdSchema });

const customerRouter = Router();
customerRouter.use(authenticate, authorizeRoles(USER_ROLES.CUSTOMER));

customerRouter.get('/profile', getCustomerProfile);
customerRouter.put(
  '/profile',
  validate(updateCustomerProfileSchema),
  updateCustomerProfile
);

export const addressRouter = Router();
addressRouter.use(authenticate, authorizeRoles(USER_ROLES.CUSTOMER));

addressRouter.post('/', validate(addressSchema), createAddress);
addressRouter.get('/', listAddresses);
addressRouter.put(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(addressSchema),
  updateAddress
);
addressRouter.delete('/:id', validate(idParamSchema, 'params'), deleteAddress);

export default customerRouter;
