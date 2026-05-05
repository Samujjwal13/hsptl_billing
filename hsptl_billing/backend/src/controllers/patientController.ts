import { Request, Response } from 'express';
import { createPatient, deletePatient, getAllPatients, getPatientById, updatePatient } from '../services/patientService';

export const listPatients = (req: Request, res: Response) => {
  const patients = getAllPatients();
  res.json(patients);
};

export const getPatient = (req: Request, res: Response) => {
  const patient = getPatientById(req.params.id);
  if (!patient) {
    return res.status(404).json({ error: 'Patient not found' });
  }
  res.json(patient);
};

export const addPatient = (req: Request, res: Response) => {
  const patient = createPatient(req.body);
  res.status(201).json(patient);
};

export const editPatient = (req: Request, res: Response) => {
  const patient = updatePatient(req.params.id, req.body);
  res.json(patient);
};

export const removePatient = (req: Request, res: Response) => {
  deletePatient(req.params.id);
  res.status(204).send();
};
