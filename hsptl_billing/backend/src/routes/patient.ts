import { Router } from 'express';
import { authMiddleware, authorizeRoles } from '../middleware/authMiddleware';
import { addPatient, editPatient, getPatient, listPatients, removePatient } from '../controllers/patientController';

const router = Router();
router.use(authMiddleware);

router.get('/', authorizeRoles('admin', 'doctor', 'cashier'), listPatients);
router.post('/', authorizeRoles('admin', 'doctor'), addPatient);
router.get('/:id', authorizeRoles('admin', 'doctor', 'cashier'), getPatient);
router.put('/:id', authorizeRoles('admin', 'doctor'), editPatient);
router.delete('/:id', authorizeRoles('admin'), removePatient);

export default router;
