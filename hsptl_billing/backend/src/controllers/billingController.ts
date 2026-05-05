import { Request, Response } from 'express';
import { createOpdBill, createIpdBill } from '../services/billingService';

export const generateOpdBill = async (req: Request, res: Response) => {
  const billData = req.body;
  const billingResult = await createOpdBill(billData);
  res.json({
    ...billingResult,
    invoiceUrl: `/api/billing/invoice/${billingResult.billId}`
  });
};

export const generateIpdBill = async (req: Request, res: Response) => {
  const billData = req.body;
  const billingResult = await createIpdBill(billData);
  res.json({
    ...billingResult,
    invoiceUrl: `/api/billing/invoice/${billingResult.billId}`
  });
};
