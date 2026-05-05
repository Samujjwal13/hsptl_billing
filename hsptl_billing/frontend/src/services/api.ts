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

export const downloadInvoice = (billId: string) => {
  const url = `${API_BASE}/billing/invoice/${billId}`;
  window.open(url, '_blank');
};
