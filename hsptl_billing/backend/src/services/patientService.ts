import { randomUUID } from 'crypto';
import { loadDb, saveDb } from '../db';

export const getAllPatients = () => {
  const db = loadDb();
  return [...db.patients].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
};

export const getPatientById = (id: string) => {
  const db = loadDb();
  return db.patients.find((patient) => patient.id === id) || null;
};

export const createPatient = (data: any) => {
  const db = loadDb();
  const patient = {
    id: randomUUID(),
    name: data.name,
    age: data.age || null,
    gender: data.gender || null,
    mobile: data.mobile || null,
    address: data.address || null,
    medicalHistory: data.medicalHistory || null,
    createdAt: new Date().toISOString()
  };

  db.patients.push(patient);
  saveDb(db);
  return patient;
};

export const updatePatient = (id: string, data: any) => {
  const db = loadDb();
  const patientIndex = db.patients.findIndex((patient) => patient.id === id);
  if (patientIndex < 0) {
    return null;
  }

  db.patients[patientIndex] = {
    ...db.patients[patientIndex],
    name: data.name,
    age: data.age || null,
    gender: data.gender || null,
    mobile: data.mobile || null,
    address: data.address || null,
    medicalHistory: data.medicalHistory || null
  };

  saveDb(db);
  return db.patients[patientIndex];
};

export const deletePatient = (id: string) => {
  const db = loadDb();
  db.patients = db.patients.filter((patient) => patient.id !== id);
  saveDb(db);
};
