import { Router } from 'express';
import { z } from 'zod';
import {
  getNotifications,
  getNotificationsUnreadCount,
  patchAllNotificationsRead,
  patchNotificationRead,
} from '../controllers/notificationController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { objectIdSchema } from '../validators/bookingValidators.js';

const idParamSchema = z.object({ id: objectIdSchema });

const router = Router();

router.use(authenticate);

router.get('/', getNotifications);
router.get('/unread-count', getNotificationsUnreadCount);
router.patch('/read-all', patchAllNotificationsRead);
router.patch(
  '/:id/read',
  validate(idParamSchema, 'params'),
  patchNotificationRead
);

export default router;
