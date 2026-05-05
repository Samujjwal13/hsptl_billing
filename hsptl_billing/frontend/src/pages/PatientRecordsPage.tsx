import { FormEvent, useEffect, useState } from 'react';
import { createPatient, deletePatient, getPatients, updatePatient } from '../services/api';

const emptyForm = {
  name: '',
  age: 0,
  gender: 'female',
  mobile: '',
  address: '',
  medicalHistory: ''
};

const PatientRecordsPage = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [form, setForm] = useState<any>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadPatients = async () => {
    try {
      const data = await getPatients();
      setPatients(data);
    } catch (err: any) {
      setError('Unable to load patients');
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      if (editingId) {
        await updatePatient(editingId, form);
      } else {
        await createPatient(form);
      }
      setForm(emptyForm);
      setEditingId(null);
      loadPatients();
    } catch (err: any) {
      setError('Unable to save patient record');
    }
  };

  const handleEdit = (patient: any) => {
    setEditingId(patient.id);
    setForm({
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      mobile: patient.mobile,
      address: patient.address,
      medicalHistory: patient.medicalHistory
    });
  };

  const handleDelete = async (id: string) => {
    await deletePatient(id);
    loadPatients();
  };

  return (
    <div style={{ maxWidth: 860, margin: '40px auto', padding: 24 }}>
      <h1>Patient Records</h1>
      <form onSubmit={handleSave} style={{ marginBottom: 24, border: '1px solid #ddd', padding: 16, borderRadius: 8 }}>
        <label style={{ display: 'block', marginBottom: 10 }}>
          Name
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label style={{ display: 'block', marginBottom: 10 }}>
          Age
          <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: Number(e.target.value) })} />
        </label>
        <label style={{ display: 'block', marginBottom: 10 }}>
          Gender
          <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label style={{ display: 'block', marginBottom: 10 }}>
          Mobile
          <input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
        </label>
        <label style={{ display: 'block', marginBottom: 10 }}>
          Address
          <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </label>
        <label style={{ display: 'block', marginBottom: 10 }}>
          Medical History
          <textarea value={form.medicalHistory} onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })} />
        </label>
        {error && <div style={{ color: 'red' }}>{error}</div>}
        <button type="submit" style={{ marginTop: 12 }}>{editingId ? 'Update Patient' : 'Create Patient'}</button>
        {editingId && <button type="button" style={{ marginLeft: 10 }} onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
      </form>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid #ccc', padding: 8 }}>Name</th>
              <th style={{ border: '1px solid #ccc', padding: 8 }}>Age</th>
              <th style={{ border: '1px solid #ccc', padding: 8 }}>Gender</th>
              <th style={{ border: '1px solid #ccc', padding: 8 }}>Mobile</th>
              <th style={{ border: '1px solid #ccc', padding: 8 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient.id}>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>{patient.name}</td>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>{patient.age}</td>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>{patient.gender}</td>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>{patient.mobile}</td>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>
                  <button onClick={() => handleEdit(patient)}>Edit</button>
                  <button onClick={() => handleDelete(patient.id)} style={{ marginLeft: 8 }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PatientRecordsPage;
