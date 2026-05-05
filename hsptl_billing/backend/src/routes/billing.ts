import { Router } from 'express';
import { authMiddleware, authorizeRoles } from '../middleware/authMiddleware';
import { generateOpdBill, generateIpdBill } from '../controllers/billingController';
import { generateInvoice } from '../controllers/invoiceController';

const router = Router();

router.use(authMiddleware);
router.post('/opd', authorizeRoles('admin', 'cashier'), generateOpdBill);
router.post('/ipd', authorizeRoles('admin', 'cashier'), generateIpdBill);
router.get('/invoice/:billId', authorizeRoles('admin', 'cashier'), generateInvoice);

export default router;
