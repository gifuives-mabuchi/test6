import { Router } from 'express';
import { ScheduleController } from '../controllers/schedule.controller';

const router = Router();
const controller = new ScheduleController();

router.get('/', controller.getAllSchedules.bind(controller));
router.get('/summary/daily', controller.getDailySummary.bind(controller));
router.get('/:id', controller.getScheduleById.bind(controller));
router.post('/', controller.createSchedule.bind(controller));
router.put('/:id', controller.updateSchedule.bind(controller));
router.delete('/:id', controller.deleteSchedule.bind(controller));
router.post('/optimize', controller.optimizeSchedules.bind(controller));
router.post('/reassign', controller.reassignSchedules.bind(controller));

export default router;
