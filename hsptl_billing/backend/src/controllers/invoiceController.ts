import { Request, Response } from 'express';
import PDFDocument from 'pdfkit';
import { getBillById } from '../services/billingService';

const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

const numberToWords = (num: number): string => {
  if (num === 0) return 'Zero';

  const underThousand = (value: number): string => {
    let words = '';
    if (value >= 100) {
      words += `${ones[Math.floor(value / 100)]} Hundred`;
      value %= 100;
      if (value) words += ' ';
    }
    if (value >= 20) {
      words += tens[Math.floor(value / 10)];
      if (value % 10) words += ` ${ones[value % 10]}`;
    } else if (value >= 10) {
      words += teens[value - 10];
    } else if (value > 0) {
      words += ones[value];
    }
    return words;
  };

  const parts = [];
  const scales = [
    { value: 1_000_000_000, label: 'Billion' },
    { value: 1_000_000, label: 'Million' },
    { value: 1_000, label: 'Thousand' },
    { value: 1, label: '' }
  ];

  for (const scale of scales) {
    if (num >= scale.value) {
      const part = Math.floor(num / scale.value);
      num %= scale.value;
      parts.push(`${underThousand(part)}${scale.label ? ` ${scale.label}` : ''}`.trim());
    }
  }

  return parts.join(' ').trim();
};

const amountToWords = (amount: number): string => {
  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);
  let result = numberToWords(rupees);
  if (paise > 0) {
    result += ` and ${numberToWords(paise)} Paise`;
  }
  return result;
};

const writeDetailRow = (
  doc: PDFKit.PDFDocument,
  label1: string,
  value1: string,
  label2?: string,
  value2?: string
) => {
  const x = 40;
  const y = doc.y;

  doc.font('Helvetica-Bold').fontSize(9).text(label1, x, y);
  doc.font('Helvetica').fontSize(9).text(value1 || '-', x + 100, y, { width: 180 });

  if (label2) {
    doc.font('Helvetica-Bold').fontSize(9).text(label2, x + 300, y);
    doc.font('Helvetica').fontSize(9).text(value2 || '-', x + 360, y, { width: 180 });
  }

  doc.moveDown(1.1);
};

export const generateInvoice = (req: Request, res: Response) => {
  const bill = getBillById(req.params.billId);
  if (!bill) {
    return res.status(404).json({ error: 'Bill not found' });
  }

  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="invoice-${bill.id}.pdf"`);
  doc.pipe(res);

  if (bill.billType === 'OPD') {
    doc.font('Helvetica-Bold').fontSize(18).text('New Life Hospital', { align: 'center' });
    doc.font('Helvetica').fontSize(10).text('123 Health Avenue, Noida, Uttar Pradesh', { align: 'center' });
    doc.font('Helvetica').fontSize(10).text('Phone: +91-98765-43210 | Email: info@newlifehospital.com', { align: 'center' });
    doc.moveDown(0.5);
    doc.font('Helvetica-Bold').fontSize(12).text('OPD Payment Receipt', { align: 'center', underline: true });
    doc.moveDown(1);

    writeDetailRow(doc, 'Invoice No:', bill.id, 'Receipt No:', bill.receiptNo || '-');
    writeDetailRow(doc, 'Visit Date:', bill.dateTime || bill.generatedAt, 'Generated At:', bill.generatedAt);
    writeDetailRow(doc, 'UHID / OP ID:', `${bill.uhid || '-'} / ${bill.opId || '-'}`, 'Patient ID:', bill.patientId || '-');
    writeDetailRow(doc, 'Name:', bill.patientName || '-', 'TPA / Category:', bill.tpaCategory || 'NA');
    writeDetailRow(doc, 'Department:', bill.department || '-', 'Doctor:', bill.doctor || '-');
    writeDetailRow(doc, 'Age / DOB:', bill.ageDob || '-', 'Gen / Mobile:', bill.genderMobile || '-');
    writeDetailRow(doc, 'Software User:', bill.softwareUser || '-', 'Payment Mode:', bill.paymentMode || 'Cash');
    writeDetailRow(doc, 'Payment Status:', bill.paymentStatus || 'N/A', 'Address:', bill.address || '-');

    if (bill.payments && bill.payments.length) {
      doc.moveDown(0.2);
      doc.font('Helvetica-Bold').fontSize(10).text('Payment Details:', { underline: true });
      doc.moveDown(0.2);
      bill.payments.forEach((payment: any, index: number) => {
        doc.font('Helvetica').fontSize(9).text(`${index + 1}. ${payment.mode} - ₹${Number(payment.amount || 0).toFixed(2)} - ${payment.status}`);
        if (payment.mode === 'UPI' && payment.details) {
          doc.font('Helvetica').fontSize(9).text(`   UPI VPA: ${payment.details.payerVpa || '-'}`);
          doc.font('Helvetica').fontSize(9).text(`   TXN ID: ${payment.details.transactionId || '-'}`);
          doc.font('Helvetica').fontSize(9).text(`   Request ID: ${payment.details.paymentRequestId || '-'}`);
        }
      });
    } else if (bill.paymentMode === 'UPI' && bill.upiPayment) {
      doc.moveDown(0.2);
      writeDetailRow(doc, 'UPI VPA:', bill.upiPayment.payerVpa || '-', 'TXN ID:', bill.upiPayment.transactionId || '-');
      writeDetailRow(doc, 'UPI Request ID:', bill.upiPayment.paymentRequestId || '-', '', '');
    }

    doc.moveDown(0.5);

    const tableTop = doc.y;
    const leftX = 40;

    doc.font('Helvetica-Bold').fontSize(10).text('S.No.', leftX, tableTop, { width: 40 });
    doc.text('Particulars', leftX + 50, tableTop, { width: 280 });
    doc.text('Amount (₹)', leftX + 340, tableTop, { width: 90, align: 'right' });

    doc.moveDown(0.4);
    doc.moveTo(leftX, doc.y).lineTo(leftX + 430, doc.y).stroke();
    doc.moveDown(0.5);

    bill.items.forEach((item: any, index: number) => {
      const amountValue = Number(item.amount || 0).toFixed(2);
      doc.font('Helvetica').fontSize(10).text(`${index + 1}`, leftX, doc.y, { width: 40 });
      doc.text(item.itemName || '-', leftX + 50, doc.y, { width: 280 });
      doc.text(amountValue, leftX + 340, doc.y, { width: 90, align: 'right' });
      doc.moveDown(0.8);
    });

    doc.moveTo(leftX, doc.y).lineTo(leftX + 430, doc.y).stroke();
    doc.moveDown(0.8);

    const amountText = `Rupees ${amountToWords(Number(bill.totalAmount || 0))} Only`;
    doc.font('Helvetica-Bold').fontSize(10).text('Total Amount', leftX + 50, doc.y, { width: 280 });
    doc.text(Number(bill.totalAmount || 0).toFixed(2), leftX + 340, doc.y, { width: 90, align: 'right' });

    doc.moveDown(1.2);
    doc.font('Helvetica').fontSize(10).text(`Amount in words: ${amountText}`);
    doc.moveDown(1);
    doc.font('Helvetica').fontSize(10).text(`Received with thanks Rs. ${Number(bill.totalAmount || 0).toFixed(2)}/- from ${bill.patientName || 'the patient'}.`);
    doc.moveDown(2);
    doc.text('Authorized Signature', { align: 'right' });
  } else {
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
  }

  doc.end();
};
