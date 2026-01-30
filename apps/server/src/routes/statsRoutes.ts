import { Router } from 'express';
import { getOverview, getTodayStatus } from '../controllers';
import { authenticate } from '../middleware';

const router = Router();

router.use(authenticate);

router.get('/overview', getOverview);
router.get('/today', getTodayStatus);

export default router;
