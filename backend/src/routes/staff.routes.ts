import { Router } from 'express';
import { StaffController } from '../controllers/staff.controller';

const router = Router();
const controller = new StaffController();

router.get('/', controller.getAllStaff.bind(controller));
router.get('/:id', controller.getStaffById.bind(controller));
router.post('/', controller.createStaff.bind(controller));
router.put('/:id', controller.updateStaff.bind(controller));
router.delete('/:id', controller.deleteStaff.bind(controller));
router.get('/:id/analytics', controller.getStaffAnalytics.bind(controller));

export default router;
