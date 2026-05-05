import { Request, Response } from 'express';
import { authenticateUser } from '../services/authService';

export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;

  try {
    const token = await authenticateUser(username, password);
    res.json({ token });
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
};
