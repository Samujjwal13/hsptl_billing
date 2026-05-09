import { FormEvent, useState } from 'react';
import { createOpdBill, downloadInvoice, initiateUpiPayment, confirmUpiPayment } from '../services/api';

const OpdBillingPage = () => {
  const [receiptNo, setReceiptNo] = useState('REC-1001');
  const [uhid, setUhid] = useState('UH12345');
  const [opId, setOpId] = useState('OPD-6789');
  const [dateTime, setDateTime] = useState(new Date().toLocaleString());
  const [tpaCategory, setTpaCategory] = useState('NA');
  const [department, setDepartment] = useState('GENERAL MEDICINE');
  const [doctor, setDoctor] = useState('ASHOK');
  const [ageDob, setAgeDob] = useState('22Y 1M 20D');
  const [genderMobile, setGenderMobile] = useState('Male / 8785665445');
  const [softwareUser, setSoftwareUser] = useState('Soft');
  const [address, setAddress] = useState('NOIDA');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [upiVpa, setUpiVpa] = useState('rajkumar@upi');
  const [upiTransactionId, setUpiTransactionId] = useState('');
  const [upiLink, setUpiLink] = useState('');
  const [patientId, setPatientId] = useState('PAT-123');
  const [patientName, setPatientName] = useState('Raj Kumar');
  const [serviceName, setServiceName] = useState('Consultation Fee');
  const [amount, setAmount] = useState(500);
  const [items, setItems] = useState<any[]>([{ serviceName: 'Consultation Fee', amount: 500 }]);
  const [result, setResult] = useState<any>(null);

  const addService = () => {
    if (!serviceName || amount <= 0) return;
    setItems([...items, { serviceName, amount }]);
    setServiceName('');
    setAmount(0);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const bill = await createOpdBill({
      receiptNo,
      uhid,
      opId,
      dateTime,
      tpaCategory,
      department,
      doctor,
      ageDob,
      genderMobile,
      softwareUser,
      address,
      paymentMode,
      patientId,
      patientName,
      services: items,
      upiPayment: paymentMode === 'UPI' ? { payerVpa: upiVpa } : undefined
    });

    setResult(bill);
    setUpiLink('');
    setUpiTransactionId('');
  };

  const handleInitiateUpi = async () => {
    if (!result?.billId) return;

    const payment = await initiateUpiPayment(result.billId, upiVpa);
    setUpiLink(payment.upiUrl);
    setResult({ ...result, paymentStatus: payment.status, upiPayment: { ...result.upiPayment, payerVpa: upiVpa, paymentRequestId: payment.paymentRequestId } });
  };

  const handleConfirmUpi = async () => {
    if (!result?.billId || !upiTransactionId) return;

    const updated = await confirmUpiPayment(result.billId, {
      transactionId: upiTransactionId,
      payerVpa: upiVpa,
      status: 'Completed'
    });

    setResult(updated);
  };

  const totalAmount = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <div style={{ maxWidth: 760, margin: '40px auto', padding: 24 }}>
      <h1>OPD Billing</h1>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <label>
            Receipt No
            <input value={receiptNo} onChange={(e) => setReceiptNo(e.target.value)} />
          </label>
          <label>
            UHID
            <input value={uhid} onChange={(e) => setUhid(e.target.value)} />
          </label>
          <label>
            OP ID
            <input value={opId} onChange={(e) => setOpId(e.target.value)} />
          </label>
          <label>
            Date / Time
            <input value={dateTime} onChange={(e) => setDateTime(e.target.value)} />
          </label>
          <label>
            TPA / Category
            <input value={tpaCategory} onChange={(e) => setTpaCategory(e.target.value)} />
          </label>
          <label>
            Payment Mode
            <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="UPI">UPI</option>
            </select>
          </label>
          {paymentMode === 'UPI' && (
            <label>
              UPI VPA
              <input value={upiVpa} onChange={(e) => setUpiVpa(e.target.value)} />
            </label>
          )}
          <label>
            Patient Name
            <input value={patientName} onChange={(e) => setPatientName(e.target.value)} />
          </label>
          <label>
            Patient ID
            <input value={patientId} onChange={(e) => setPatientId(e.target.value)} />
          </label>
          <label>
            Department
            <input value={department} onChange={(e) => setDepartment(e.target.value)} />
          </label>
          <label>
            Doctor
            <input value={doctor} onChange={(e) => setDoctor(e.target.value)} />
          </label>
          <label>
            Age / DOB
            <input value={ageDob} onChange={(e) => setAgeDob(e.target.value)} />
          </label>
          <label>
            Gen / Mobile
            <input value={genderMobile} onChange={(e) => setGenderMobile(e.target.value)} />
          </label>
          <label>
            Software User
            <input value={softwareUser} onChange={(e) => setSoftwareUser(e.target.value)} />
          </label>
          <label style={{ gridColumn: '1 / span 2' }}>
            Address
            <input value={address} onChange={(e) => setAddress(e.target.value)} />
          </label>
        </div>

        <div style={{ marginTop: 24, borderTop: '1px solid #ddd', paddingTop: 16 }}>
          <h2>Services</h2>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <label style={{ flex: '1 1 240px' }}>
              Service
              <input value={serviceName} onChange={(e) => setServiceName(e.target.value)} />
            </label>
            <label style={{ flex: '0 0 140px' }}>
              Amount
              <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
            </label>
            <button type="button" onClick={addService} style={{ height: 36 }}>Add service</button>
          </div>
          <ul style={{ marginTop: 16 }}>
            {items.map((item, idx) => (
              <li key={idx}>{item.serviceName}: ₹{item.amount.toFixed(2)}</li>
            ))}
          </ul>
          <div style={{ marginTop: 12, fontWeight: 'bold' }}>Total Amount: ₹{totalAmount.toFixed(2)}</div>
        </div>

        <button type="submit" style={{ marginTop: 24 }}>Generate OPD Bill</button>
      </form>

      {result && (
        <div style={{ marginTop: 32, padding: 16, border: '1px solid #ccc' }}>
          <h2>Bill Created</h2>
          <div style={{ marginBottom: 12 }}>
            <strong>Bill ID:</strong> {result.billId}
            <br />
            <strong>Payment Mode:</strong> {result.paymentMode}
            <br />
            <strong>Payment Status:</strong> {result.paymentStatus || 'N/A'}
            {result.paymentMode === 'UPI' && (
              <>
                <br />
                <strong>UPI VPA:</strong> {result.upiPayment?.payerVpa || upiVpa}
                <br />
                <strong>UPI Request:</strong> {result.upiPayment?.paymentRequestId || 'Not initiated'}
              </>
            )}
          </div>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{JSON.stringify(result, null, 2)}</pre>
          <button type="button" onClick={() => downloadInvoice(result.billId)} style={{ marginTop: 12 }}>
            Download Invoice
          </button>

          {result.paymentMode === 'UPI' && (
            <div style={{ marginTop: 24, padding: 16, border: '1px solid #ddd' }}>
              <h3>UPI Payment</h3>
              <button type="button" onClick={handleInitiateUpi} style={{ marginBottom: 12 }}>
                Initiate UPI Payment
              </button>
              {upiLink && (
                <div style={{ marginBottom: 12 }}>
                  <div><strong>UPI Link:</strong></div>
                  <div style={{ wordBreak: 'break-all' }}>{upiLink}</div>
                </div>
              )}
              <label style={{ display: 'block', marginBottom: 12 }}>
                UPI Transaction ID
                <input value={upiTransactionId} onChange={(e) => setUpiTransactionId(e.target.value)} />
              </label>
              <button type="button" onClick={handleConfirmUpi}>
                Confirm UPI Payment Received
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OpdBillingPage;
