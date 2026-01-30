import { Router } from 'express';
import authRoutes from './authRoutes';
import habitRoutes from './habitRoutes';
import statsRoutes from './statsRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/habits', habitRoutes);
router.use('/stats', statsRoutes);

export default router;
