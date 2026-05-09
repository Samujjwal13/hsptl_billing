const fs = require('fs');
const path = require('path');

const API_BASE = 'http://localhost:4000';
const outputFile = path.join(__dirname, '..', 'invoice-opd-partial-payment.pdf');

const run = async () => {
  console.log('Logging in...');
  const loginResponse = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'Admin@123' })
  });

  if (!loginResponse.ok) {
    const text = await loginResponse.text();
    throw new Error(`Login failed: ${loginResponse.status} ${text}`);
  }

  const { token } = await loginResponse.json();
  console.log('Logged in successfully.');

  const billData = {
    receiptNo: 'REC-2002',
    uhid: 'UH54321',
    opId: 'OPD-4321',
    dateTime: new Date().toLocaleString(),
    tpaCategory: 'NA',
    department: 'GENERAL MEDICINE',
    doctor: 'DR. MEERA',
    ageDob: '30Y 0M 5D',
    genderMobile: 'Female / 9123456780',
    softwareUser: 'Soft',
    address: 'Noida',
    paymentMode: 'Mixed',
    patientId: 'PAT-456',
    patientName: 'Sita Sharma',
    services: [
      { serviceName: 'Consultation Fee', amount: 500 },
      { serviceName: 'Medicines', amount: 300 }
    ]
  };

  console.log('Creating OPD bill...');
  const createResponse = await fetch(`${API_BASE}/api/billing/opd`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(billData)
  });

  if (!createResponse.ok) {
    const text = await createResponse.text();
    throw new Error(`Bill creation failed: ${createResponse.status} ${text}`);
  }

  const billResult = await createResponse.json();
  console.log('OPD bill created:', billResult.billId);

  const upiAmount = 500;
  console.log(`Initiating UPI payment for ₹${upiAmount}...`);
  const upiResponse = await fetch(`${API_BASE}/api/payments/upi/initiate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ billId: billResult.billId, payerVpa: 'sita@upi', amount: upiAmount })
  });

  if (!upiResponse.ok) {
    const text = await upiResponse.text();
    throw new Error(`UPI initiation failed: ${upiResponse.status} ${text}`);
  }

  const upiResult = await upiResponse.json();
  console.log('UPI payment initiated:', upiResult);
  console.log(`Use this UPI URL to pay: ${upiResult.upiUrl}`);

  const transactionId = 'TXNUPI12345';
  console.log('Confirming UPI payment...');
  const confirmResponse = await fetch(`${API_BASE}/api/payments/upi/confirm`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      billId: billResult.billId,
      paymentRequestId: upiResult.paymentRequestId,
      transactionId,
      payerVpa: 'sita@upi',
      status: 'Completed'
    })
  });

  if (!confirmResponse.ok) {
    const text = await confirmResponse.text();
    throw new Error(`UPI confirmation failed: ${confirmResponse.status} ${text}`);
  }

  const confirmResult = await confirmResponse.json();
  console.log('UPI payment confirmed:', confirmResult.paymentStatus || confirmResult.status);

  const cashAmount = billData.services.reduce((sum, item) => sum + item.amount, 0) - upiAmount;
  console.log(`Recording remaining cash payment of ₹${cashAmount}...`);
  const cashResponse = await fetch(`${API_BASE}/api/payments/cash`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ billId: billResult.billId, amount: cashAmount })
  });

  if (!cashResponse.ok) {
    const text = await cashResponse.text();
    throw new Error(`Cash payment recording failed: ${cashResponse.status} ${text}`);
  }

  const cashResult = await cashResponse.json();
  console.log('Cash payment recorded:', cashResult.paymentStatus || cashResult.paymentStatus);

  console.log('Downloading final invoice PDF...');
  const invoiceResponse = await fetch(`${API_BASE}/api/billing/invoice/${billResult.billId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!invoiceResponse.ok) {
    const text = await invoiceResponse.text();
    throw new Error(`Invoice download failed: ${invoiceResponse.status} ${text}`);
  }

  const buffer = Buffer.from(await invoiceResponse.arrayBuffer());
  fs.writeFileSync(outputFile, buffer);
  console.log(`PDF downloaded to: ${outputFile}`);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});