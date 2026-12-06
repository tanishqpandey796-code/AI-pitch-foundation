import { Router } from 'express';
import {
  getConversations,
  getConversationMessages,
  postConversationMessage,
  patchConversationRead,
} from '../controllers/chatController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { USER_ROLES } from '../constants/userRoles.js';
import {
  conversationIdParamSchema,
  sendMessageSchema,
} from '../validators/chatValidators.js';

const router = Router();

router.use(
  authenticate,
  authorizeRoles(USER_ROLES.CUSTOMER, USER_ROLES.WORKER)
);

router.get('/conversations', getConversations);
router.get(
  '/conversations/:id/messages',
  validate(conversationIdParamSchema, 'params'),
  getConversationMessages
);
router.post(
  '/conversations/:id/messages',
  validate(conversationIdParamSchema, 'params'),
  validate(sendMessageSchema),
  postConversationMessage
);
router.patch(
  '/conversations/:id/read',
  validate(conversationIdParamSchema, 'params'),
  patchConversationRead
);

export default router;
