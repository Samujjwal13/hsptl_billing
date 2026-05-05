import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const dataDir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'hospital.json');

export type DbData = {
  users: Array<{ id: string; username: string; passwordHash: string; role: string; createdAt: string }>;
  patients: Array<any>;
  bills: Array<any>;
  billItems: Array<any>;
};

const initialData: DbData = {
  users: [],
  patients: [],
  bills: [],
  billItems: []
};

const loadDb = (): DbData => {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2), 'utf8');
    return JSON.parse(JSON.stringify(initialData));
  }

  const raw = fs.readFileSync(dbPath, 'utf8');
  return JSON.parse(raw) as DbData;
};

const saveDb = (db: DbData) => {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
};

const seedUsers = () => {
  const db = loadDb();
  if (db.users.length > 0) {
    return;
  }

  const now = new Date().toISOString();
  db.users.push({
    id: 'u-admin',
    username: 'admin',
    passwordHash: bcrypt.hashSync('Admin@123', 10),
    role: 'admin',
    createdAt: now
  });
  db.users.push({
    id: 'u-cashier',
    username: 'cashier',
    passwordHash: bcrypt.hashSync('Cashier@123', 10),
    role: 'cashier',
    createdAt: now
  });
  db.users.push({
    id: 'u-doctor',
    username: 'doctor',
    passwordHash: bcrypt.hashSync('Doctor@123', 10),
    role: 'doctor',
    createdAt: now
  });
  saveDb(db);
};

seedUsers();

export { loadDb, saveDb };
