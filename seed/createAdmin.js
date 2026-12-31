import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const createAdmin = async () => {
  const name = process.env.ADMIN_NAME || 'Scrumpts Administrator';
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env before running admin:create.');
    process.exit(1);
  }

  await connectDB();

  const existing = await Admin.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.log(`Admin already exists: ${existing.email}`);
    process.exit(0);
  }

  const admin = await Admin.create({
    name,
    email: email.toLowerCase(),
    password,
    role: 'superadmin',
  });

  console.log(`Created superadmin account: ${admin.email}`);
  process.exit(0);
};

createAdmin().catch((err) => {
  console.error('Admin creation error:', err);
  process.exit(1);
});
