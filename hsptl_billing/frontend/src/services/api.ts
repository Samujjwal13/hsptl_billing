import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const http = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('hospital_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = async (username: string, password: string) => {
  const response = await http.post('/auth/login', { username, password });
  return response.data;
};

export const createOpdBill = async (billData: any) => {
  const response = await http.post('/billing/opd', billData);
  return response.data;
};

export const createIpdBill = async (billData: any) => {
  const response = await http.post('/billing/ipd', billData);
  return response.data;
};

export const getPatients = async () => {
  const response = await http.get('/patients');
  return response.data;
};

export const createPatient = async (patientData: any) => {
  const response = await http.post('/patients', patientData);
  return response.data;
};

export const updatePatient = async (id: string, patientData: any) => {
  const response = await http.put(`/patients/${id}`, patientData);
  return response.data;
};

export const deletePatient = async (id: string) => {
  await http.delete(`/patients/${id}`);
};

export const initiateUpiPayment = async (billId: string, payerVpa: string) => {
  const response = await http.post('/payments/upi/initiate', { billId, payerVpa });
  return response.data;
};

export const confirmUpiPayment = async (billId: string, paymentData: any) => {
  const response = await http.post('/payments/upi/confirm', { billId, ...paymentData });
  return response.data;
};

export const downloadInvoice = async (billId: string) => {
  const response = await http.get(`/billing/invoice/${billId}`, {
    responseType: 'blob'
  });

  const blob = new Blob([response.data], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `invoice-${billId}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
