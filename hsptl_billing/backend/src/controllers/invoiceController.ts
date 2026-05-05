import { Request, Response } from 'express';
import PDFDocument from 'pdfkit';
import { getBillById } from '../services/billingService';

export const generateInvoice = (req: Request, res: Response) => {
  const bill = getBillById(req.params.billId);
  if (!bill) {
    return res.status(404).json({ error: 'Bill not found' });
  }

  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="invoice-${bill.id}.pdf"`);

  doc.fontSize(20).text('Hospital Invoice', { align: 'center' });
  doc.moveDown();

  doc.fontSize(12).text(`Invoice ID: ${bill.id}`);
  doc.text(`Type: ${bill.billType}`);
  doc.text(`Patient: ${bill.patientName}`);
  if (bill.patientId) {
    doc.text(`Patient ID: ${bill.patientId}`);
  }
  doc.text(`Generated At: ${bill.generatedAt}`);
  doc.moveDown();

  doc.text('Items:', { underline: true });
  bill.items.forEach((item: any) => {
    doc.text(`${item.itemName} - ₹${item.amount}`);
  });

  doc.moveDown();
  doc.fontSize(14).text(`Total Amount: ₹${bill.totalAmount}`);
  doc.pipe(res);
  doc.end();
};
