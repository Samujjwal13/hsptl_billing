import { Router } from 'express';
import { authMiddleware, authorizeRoles } from '../middleware/authMiddleware';
import { initiateUpiPayment, confirmUpiPayment, addCashPayment } from '../controllers/paymentController';

const router = Router();
router.use(authMiddleware);
router.post('/upi/initiate', authorizeRoles('admin', 'cashier'), initiateUpiPayment);
router.post('/upi/confirm', authorizeRoles('admin', 'cashier'), confirmUpiPayment);
router.post('/cash', authorizeRoles('admin', 'cashier'), addCashPayment);

export default router;
