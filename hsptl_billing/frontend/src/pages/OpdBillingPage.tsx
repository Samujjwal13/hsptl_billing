import { FormEvent, useState } from 'react';
import { createOpdBill, downloadInvoice } from '../services/api';

const OpdBillingPage = () => {
  const [patientId, setPatientId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [amount, setAmount] = useState(0);
  const [items, setItems] = useState<any[]>([]);
  const [result, setResult] = useState<any>(null);

  const addService = () => {
    if (!serviceName || amount <= 0) return;
    setItems([...items, { serviceName, amount }]);
    setServiceName('');
    setAmount(0);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const bill = await createOpdBill({ patientId, patientName, services: items });
    setResult(bill);
  };

  return (
    <div style={{ maxWidth: 680, margin: '40px auto', padding: 24 }}>
      <h1>OPD Billing</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Patient ID
          <input value={patientId} onChange={(e) => setPatientId(e.target.value)} />
        </label>
        <label style={{ display: 'block', marginTop: 16 }}>
          Patient Name
          <input value={patientName} onChange={(e) => setPatientName(e.target.value)} />
        </label>
        <div style={{ marginTop: 16 }}>
          <label>
            Service
            <input value={serviceName} onChange={(e) => setServiceName(e.target.value)} />
          </label>
          <label style={{ marginLeft: 16 }}>
            Amount
            <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
          </label>
          <button type="button" onClick={addService} style={{ marginLeft: 16 }}>Add service</button>
        </div>
        <ul style={{ marginTop: 16 }}>
          {items.map((item, idx) => (
            <li key={idx}>{item.serviceName}: ₹{item.amount}</li>
          ))}
        </ul>
        <button type="submit" style={{ marginTop: 20 }}>Generate OPD Bill</button>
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

export default OpdBillingPage;
