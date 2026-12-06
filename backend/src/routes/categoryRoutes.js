import { Router } from 'express';
import { z } from 'zod';
import {
  getCategoryById,
  listCategories,
} from '../controllers/categoryController.js';
import { validate } from '../middleware/validateMiddleware.js';
import { objectIdSchema } from '../validators/bookingValidators.js';

const router = Router();
const idParamSchema = z.object({ id: objectIdSchema });

router.get('/', listCategories);
router.get('/:id', validate(idParamSchema, 'params'), getCategoryById);

export default router;
