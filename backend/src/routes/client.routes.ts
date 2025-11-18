import { Router } from 'express';
import { ClientController } from '../controllers/client.controller';

const router = Router();
const controller = new ClientController();

router.get('/', controller.getAllClients.bind(controller));
router.get('/stats/care-level', controller.getStatsByCareLevel.bind(controller));
router.get('/:id', controller.getClientById.bind(controller));
router.post('/', controller.createClient.bind(controller));
router.put('/:id', controller.updateClient.bind(controller));
router.delete('/:id', controller.deleteClient.bind(controller));

export default router;
