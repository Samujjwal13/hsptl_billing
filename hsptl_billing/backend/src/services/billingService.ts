import { randomUUID } from 'crypto';
import { loadDb, saveDb } from '../db';

const sumPayments = (payments: any[]) => payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

const calculatePaymentStatus = (payments: any[], totalAmount: number) => {
  if (!payments || payments.length === 0) {
    return 'Pending';
  }

  const completedSum = payments
    .filter((payment) => payment.status === 'Completed')
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const hasPending = payments.some((payment) => payment.status === 'Pending');

  if (completedSum >= totalAmount && !hasPending) {
    return 'Completed';
  }
  if (completedSum > 0) {
    return 'Partial';
  }
  return 'Pending';
};

const getPaymentMode = (payments: any[], fallback: string) => {
  if (!payments || payments.length === 0) return fallback;
  if (payments.length === 1) return payments[0].mode || fallback;
  return 'Mixed';
};

export const getBillById = (id: string) => {
  const db = loadDb();
  const bill = db.bills.find((bill) => bill.id === id);
  if (!bill) return null;
  const items = db.billItems.filter((item) => item.billId === id);
  return { ...bill, items };
};

export const createOpdBill = async (data: any) => {
  const db = loadDb();
  const billId = randomUUID();
  const services = data.services || [];
  const totalAmount = services.reduce((sum: number, item: any) => sum + Number(item.amount || 0), 0);
  const generatedAt = new Date().toISOString();
  const payments = data.payments || [];
  const paymentMode = getPaymentMode(payments, data.paymentMode || 'Cash');
  const paymentStatus = calculatePaymentStatus(payments, totalAmount);

  const bill = {
    id: billId,
    billType: 'OPD',
    receiptNo: data.receiptNo || null,
    uhid: data.uhid || null,
    opId: data.opId || null,
    dateTime: data.dateTime || generatedAt,
    tpaCategory: data.tpaCategory || 'NA',
    paymentMode,
    paymentStatus,
    department: data.department || null,
    doctor: data.doctor || null,
    ageDob: data.ageDob || null,
    genderMobile: data.genderMobile || null,
    softwareUser: data.softwareUser || null,
    address: data.address || null,
    patientId: data.patientId || null,
    patientName: data.patientName || null,
    totalAmount,
    generatedAt,
    upiPayment: data.upiPayment || null,
    payments,
    metadata: { services }
  };

  db.bills.push(bill);
  services.forEach((service: any) => {
    db.billItems.push({
      id: randomUUID(),
      billId,
      itemName: service.serviceName,
      amount: service.amount,
      itemType: 'OPD_SERVICE'
    });
  });

  saveDb(db);

  return {
    billId,
    billType: 'OPD',
    receiptNo: data.receiptNo || null,
    uhid: data.uhid || null,
    opId: data.opId || null,
    dateTime: data.dateTime || generatedAt,
    tpaCategory: data.tpaCategory || 'NA',
    paymentMode,
    paymentStatus,
    department: data.department || null,
    doctor: data.doctor || null,
    ageDob: data.ageDob || null,
    genderMobile: data.genderMobile || null,
    softwareUser: data.softwareUser || null,
    address: data.address || null,
    patientId: data.patientId || null,
    patientName: data.patientName || null,
    services,
    totalAmount,
    generatedAt,
    upiPayment: data.upiPayment || null,
    payments
  };
};

export const addBillPayment = (billId: string, paymentData: any) => {
  const db = loadDb();
  const bill = db.bills.find((bill) => bill.id === billId);
  if (!bill) return null;

  bill.payments = bill.payments || [];
  bill.payments.push({
    mode: paymentData.mode,
    amount: Number(paymentData.amount || 0),
    status: paymentData.status || 'Completed',
    details: paymentData.details || {},
    createdAt: new Date().toISOString()
  });

  bill.paymentMode = getPaymentMode(bill.payments, bill.paymentMode || 'Mixed');
  bill.paymentStatus = calculatePaymentStatus(bill.payments, bill.totalAmount);

  if (paymentData.mode === 'UPI') {
    bill.upiPayment = {
      ...(bill.upiPayment || {}),
      ...paymentData.details,
      amount: Number(paymentData.amount || bill.upiPayment?.amount || 0),
      paymentRequestId: paymentData.details?.paymentRequestId || bill.upiPayment?.paymentRequestId || '',
      payerVpa: paymentData.details?.payerVpa || bill.upiPayment?.payerVpa || '',
      transactionId: paymentData.details?.transactionId || bill.upiPayment?.transactionId || '',
      receivedAt: paymentData.details?.receivedAt || bill.upiPayment?.receivedAt || ''
    };
  }

  saveDb(db);
  return bill;
};

export const confirmBillPayment = (billId: string, paymentData: any) => {
  const db = loadDb();
  const bill = db.bills.find((bill) => bill.id === billId);
  if (!bill) return null;

  bill.payments = bill.payments || [];
  const pendingPayment = bill.payments.find((payment: any) => payment.mode === 'UPI' && payment.status === 'Pending' && (!paymentData.paymentRequestId || payment.details?.paymentRequestId === paymentData.paymentRequestId));
  if (!pendingPayment) return null;

  pendingPayment.status = paymentData.status || 'Completed';
  pendingPayment.details = {
    ...pendingPayment.details,
    transactionId: paymentData.transactionId || pendingPayment.details?.transactionId || '',
    payerVpa: paymentData.payerVpa || pendingPayment.details?.payerVpa || '',
    receivedAt: new Date().toISOString(),
    paymentRequestId: pendingPayment.details?.paymentRequestId || paymentData.paymentRequestId || ''
  };

  bill.paymentStatus = calculatePaymentStatus(bill.payments, bill.totalAmount);
  bill.paymentMode = getPaymentMode(bill.payments, bill.paymentMode || 'Mixed');
  bill.upiPayment = {
    ...(bill.upiPayment || {}),
    ...pendingPayment.details
  };

  saveDb(db);
  return bill;
};

export const createIpdBill = async (data: any) => {
  const db = loadDb();
  const billId = randomUUID();
  const medicines = data.medicines || [];
  const roomCharges = Number(data.roomCharges || 0);
  const treatmentCharges = Number(data.treatmentCharges || 0);
  const medicineTotal = medicines.reduce((sum: number, item: any) => sum + Number(item.amount || 0), 0);
  const totalAmount = roomCharges + treatmentCharges + medicineTotal;
  const generatedAt = new Date().toISOString();

  const bill = {
    id: billId,
    billType: 'IPD',
    patientId: data.patientId || null,
    patientName: data.patientName,
    totalAmount,
    generatedAt,
    metadata: { roomCharges, treatmentCharges, medicines }
  };

  db.bills.push(bill);
  db.billItems.push({
    id: randomUUID(),
    billId,
    itemName: 'Room charges',
    amount: roomCharges,
    itemType: 'IPD_ROOM'
  });
  db.billItems.push({
    id: randomUUID(),
    billId,
    itemName: 'Treatment charges',
    amount: treatmentCharges,
    itemType: 'IPD_TREATMENT'
  });

  medicines.forEach((medicine: any) => {
    db.billItems.push({
      id: randomUUID(),
      billId,
      itemName: medicine.medicineName,
      amount: medicine.amount,
      itemType: 'IPD_MEDICINE'
    });
  });

  saveDb(db);

  return {
    billId,
    billType: 'IPD',
    patientId: data.patientId || null,
    patientName: data.patientName,
    roomCharges,
    treatmentCharges,
    medicines,
    totalAmount,
    generatedAt
  };
};
