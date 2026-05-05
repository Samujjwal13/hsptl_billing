import { Router } from 'express';
import authRoutes from './auth';
import billingRoutes from './billing';
import patientRoutes from './patient';

const router = Router();

router.use('/auth', authRoutes);
router.use('/billing', billingRoutes);
router.use('/patients', patientRoutes);

export default router;
