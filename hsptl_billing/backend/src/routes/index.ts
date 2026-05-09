import { Router } from 'express';
import authRoutes from './auth';
import billingRoutes from './billing';
import patientRoutes from './patient';
import paymentsRoutes from './payments';

const router = Router();

router.use('/auth', authRoutes);
router.use('/billing', billingRoutes);
router.use('/patients', patientRoutes);
router.use('/payments', paymentsRoutes);

export default router;
