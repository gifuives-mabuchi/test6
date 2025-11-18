import { Router } from 'express';
import staffRoutes from './staff.routes';
import clientRoutes from './client.routes';
import scheduleRoutes from './schedule.routes';

const router = Router();

router.use('/staff', staffRoutes);
router.use('/clients', clientRoutes);
router.use('/schedules', scheduleRoutes);

// ヘルスチェック
router.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

export default router;
