import { randomUUID } from 'crypto';
import { loadDb, saveDb } from '../db';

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

  const bill = {
    id: billId,
    billType: 'OPD',
    patientId: data.patientId || null,
    patientName: data.patientName,
    totalAmount,
    generatedAt,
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
    patientId: data.patientId || null,
    patientName: data.patientName,
    services,
    totalAmount,
    generatedAt
  };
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
