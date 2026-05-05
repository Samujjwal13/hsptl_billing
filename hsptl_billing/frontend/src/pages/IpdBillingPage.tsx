import { FormEvent, useState } from 'react';
import { createIpdBill, downloadInvoice } from '../services/api';

const IpdBillingPage = () => {
  const [patientId, setPatientId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [roomCharges, setRoomCharges] = useState(0);
  const [treatmentCharges, setTreatmentCharges] = useState(0);
  const [medicineName, setMedicineName] = useState('');
  const [medicineAmount, setMedicineAmount] = useState(0);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [result, setResult] = useState<any>(null);

  const addMedicine = () => {
    if (!medicineName || medicineAmount <= 0) return;
    setMedicines([...medicines, { medicineName, amount: medicineAmount }]);
    setMedicineName('');
    setMedicineAmount(0);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const bill = await createIpdBill({ patientId, patientName, roomCharges, treatmentCharges, medicines });
    setResult(bill);
  };

  return (
    <div style={{ maxWidth: 680, margin: '40px auto', padding: 24 }}>
      <h1>IPD Billing</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Patient ID
          <input value={patientId} onChange={(e) => setPatientId(e.target.value)} />
        </label>
        <label style={{ display: 'block', marginTop: 16 }}>
          Patient Name
          <input value={patientName} onChange={(e) => setPatientName(e.target.value)} />
        </label>
        <label style={{ display: 'block', marginTop: 16 }}>
          Room Charges
          <input type="number" value={roomCharges} onChange={(e) => setRoomCharges(Number(e.target.value))} />
        </label>
        <label style={{ display: 'block', marginTop: 16 }}>
          Treatment Charges
          <input type="number" value={treatmentCharges} onChange={(e) => setTreatmentCharges(Number(e.target.value))} />
        </label>
        <div style={{ marginTop: 16 }}>
          <label>
            Medicine
            <input value={medicineName} onChange={(e) => setMedicineName(e.target.value)} />
          </label>
          <label style={{ marginLeft: 16 }}>
            Amount
            <input type="number" value={medicineAmount} onChange={(e) => setMedicineAmount(Number(e.target.value))} />
          </label>
          <button type="button" onClick={addMedicine} style={{ marginLeft: 16 }}>Add medicine</button>
        </div>
        <ul style={{ marginTop: 16 }}>
          {medicines.map((item, idx) => (
            <li key={idx}>{item.medicineName}: ₹{item.amount}</li>
          ))}
        </ul>
        <button type="submit" style={{ marginTop: 20 }}>Generate IPD Bill</button>
      </form>
      {result && (
        <div style={{ marginTop: 32, padding: 16, border: '1px solid #ccc' }}>
          <h2>Bill Created</h2>
          <pre>{JSON.stringify(result, null, 2)}</pre>
          <button type="button" onClick={() => downloadInvoice(result.billId)} style={{ marginTop: 12 }}>
            Download Invoice
          </button>
        </div>
      )}
    </div>
  );
};

export default IpdBillingPage;
