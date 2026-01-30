import { Router } from 'express';
import { body } from 'express-validator';
import {
  createHabit,
  getHabits,
  getHabit,
  deleteHabit,
  completeHabit,
  uncompleteHabit,
} from '../controllers';
import { authenticate } from '../middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.post(
  '/',
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Habit name is required')
      .isLength({ max: 100 })
      .withMessage('Habit name cannot exceed 100 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Description cannot exceed 500 characters'),
    body('color').optional().isHexColor().withMessage('Invalid color format'),
  ],
  createHabit
);

router.get('/', getHabits);
router.get('/:id', getHabit);
router.delete('/:id', deleteHabit);

// Completion routes
router.post('/:id/complete', completeHabit);
router.delete('/:id/complete', uncompleteHabit);

export default router;
