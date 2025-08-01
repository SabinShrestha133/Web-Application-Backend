import express from 'express';
import { appointmentController } from '../controller/appointmentController.js';

const router = express.Router();

router.post('/', appointmentController.create);
router.get('/user/:userId', appointmentController.getByUser);
router.get('/', appointmentController.getAll);
router.put('/:id', appointmentController.update);
router.delete('/:id', appointmentController.remove);

export { router as appointmentRouter }; 