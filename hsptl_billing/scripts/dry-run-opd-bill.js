const fs = require('fs');
const path = require('path');

const API_BASE = 'http://localhost:4000';
const outputFile = path.join(__dirname, '..', 'invoice-opd-sample.pdf');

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
  console.log('Login succeeded. Token received.');

  const billData = {
    receiptNo: 'REC-1001',
    uhid: 'UH12345',
    opId: 'OPD-6789',
    dateTime: new Date().toLocaleString(),
    tpaCategory: 'NA',
    department: 'GENERAL MEDICINE',
    doctor: 'DR. ASHOK',
    ageDob: '22Y 1M 20D',
    genderMobile: 'Male / 8785665445',
    softwareUser: 'Soft',
    address: 'NOIDA',
    paymentMode: 'Cash',
    patientId: 'PAT-123',
    patientName: 'Raj Kumar',
    services: [{ serviceName: 'Consultation Fee', amount: 500 }, { serviceName: 'Medicine Charges', amount: 250 }]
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
    throw new Error(`OPD bill creation failed: ${createResponse.status} ${text}`);
  }

  const billResult = await createResponse.json();
  console.log('OPD bill created:', billResult);

  const billId = billResult.billId;
  console.log(`Downloading PDF invoice for billId: ${billId}`);

  const invoiceResponse = await fetch(`${API_BASE}/api/billing/invoice/${billId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!invoiceResponse.ok) {
    const text = await invoiceResponse.text();
    throw new Error(`Invoice download failed: ${invoiceResponse.status} ${text}`);
  }

  const buffer = Buffer.from(await invoiceResponse.arrayBuffer());
  fs.writeFileSync(outputFile, buffer);

  console.log(`PDF invoice downloaded to: ${outputFile}`);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});