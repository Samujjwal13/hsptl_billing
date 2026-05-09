import { Request, Response } from 'express';
import { getBillById, addBillPayment, confirmBillPayment } from '../services/billingService';
import { randomUUID } from 'crypto';

export const initiateUpiPayment = async (req: Request, res: Response) => {
  const { billId, payerVpa, amount } = req.body;
  const bill = getBillById(billId);
  if (!bill) {
    return res.status(404).json({ error: 'Bill not found' });
  }

  const paymentAmount = Number(amount || bill.totalAmount || 0).toFixed(2);
  const paymentRequestId = randomUUID();
  const upiUrl = `upi://pay?pa=newlifehospital@upi&pn=New Life Hospital&am=${paymentAmount}&tr=${paymentRequestId}&tn=OPD Payment`;

  addBillPayment(billId, {
    mode: 'UPI',
    amount: Number(paymentAmount),
    status: 'Pending',
    details: {
      paymentRequestId,
      payerVpa: payerVpa || bill.upiPayment?.payerVpa || 'patient@upi',
      transactionId: ''
    }
  });

  return res.json({ billId, paymentRequestId, upiUrl, status: 'Pending', amount: Number(paymentAmount) });
};

export const confirmUpiPayment = async (req: Request, res: Response) => {
  const { billId, paymentRequestId, transactionId, payerVpa, status } = req.body;
  const bill = getBillById(billId);
  if (!bill) {
    return res.status(404).json({ error: 'Bill not found' });
  }

  const paymentStatus = status === 'Failed' ? 'Failed' : 'Completed';
  const updatedBill = confirmBillPayment(billId, {
    paymentRequestId,
    transactionId,
    payerVpa,
    status: paymentStatus
  });

  if (!updatedBill) {
    return res.status(404).json({ error: 'Pending UPI payment not found' });
  }

  return res.json({ ...updatedBill, status: paymentStatus });
};

export const addCashPayment = async (req: Request, res: Response) => {
  const { billId, amount } = req.body;
  const bill = getBillById(billId);
  if (!bill) {
    return res.status(404).json({ error: 'Bill not found' });
  }

  const updatedBill = addBillPayment(billId, {
    mode: 'Cash',
    amount: Number(amount || 0),
    status: 'Completed',
    details: {
      receivedAt: new Date().toISOString()
    }
  });

  return res.json({ ...updatedBill });
};
