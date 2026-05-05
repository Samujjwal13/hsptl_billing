import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { loadDb } from '../db';

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

const getUserByUsername = (username: string) => {
  const db = loadDb();
  return db.users.find((user) => user.username === username);
};

export const authenticateUser = async (username: string, password: string) => {
  const user = getUserByUsername(username);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new Error('Invalid credentials');
  }

  return jwt.sign(
    { sub: user.id, role: user.role, username: user.username },
    JWT_SECRET,
    { expiresIn: '4h' }
  );
};
