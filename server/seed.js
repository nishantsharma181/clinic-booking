// Ek baar chalao: npm run seed  (admin account aur sample services banata hai)
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User, Service, Medicine } from './models.js';

const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.startsWith('change') || ADMIN_PASSWORD.length < 8) {
  console.error('Set ADMIN_EMAIL and an 8+ character ADMIN_PASSWORD in server/.env');
  process.exit(1);
}

if (SUPERADMIN_EMAIL && (!SUPERADMIN_PASSWORD || SUPERADMIN_PASSWORD.startsWith('change') || SUPERADMIN_PASSWORD.length < 8)) {
  console.error('Set an 8+ character SUPERADMIN_PASSWORD in server/.env');
  process.exit(1);
}
if (SUPERADMIN_EMAIL?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
  console.error('SUPERADMIN_EMAIL aur ADMIN_EMAIL alag rakho.');
  process.exit(1);
}

await mongoose.connect(MONGO_URI);
await User.findOneAndUpdate(
  { email: ADMIN_EMAIL.toLowerCase() },
  { name: 'Admin', password: await bcrypt.hash(ADMIN_PASSWORD, 10), role: 'admin' },
  { upsert: true },
);
if (SUPERADMIN_EMAIL) {
  await User.findOneAndUpdate(
    { email: SUPERADMIN_EMAIL.toLowerCase() },
    { name: 'Super Admin', password: await bcrypt.hash(SUPERADMIN_PASSWORD, 10), role: 'superadmin', active: true },
    { upsert: true },
  );
  console.log('Super admin ready.');
} else console.log('SUPERADMIN_EMAIL nahi mila, super admin nahi bana.');
if (await Service.countDocuments() === 0) {
  await Service.create([
    { name: 'General Checkup', description: 'Routine health check and doctor consultation.', price: 400 },
    { name: 'Dental Care', description: 'Teeth cleaning, cavity check and advice.', price: 600 },
    { name: 'Skin Consultation', description: 'Help for acne, allergy and other skin concerns.', price: 500 },
  ]);
}
if (await Medicine.countDocuments() === 0) {
  const expiry = '2028-12-31'; // sample data
  await Medicine.create([
    { name: 'Paracetamol 500mg', category: 'Pain & Fever', price: 30, stock: 100, expiry },
    { name: 'ORS Sachet', category: 'Hydration', price: 22, stock: 60, expiry },
    { name: 'Vitamin C Tablets', category: 'Supplements', price: 95, stock: 8, expiry },
    { name: 'Antiseptic Liquid', category: 'First Aid', price: 85, stock: 40, expiry },
    { name: 'Amoxicillin 500mg', category: 'Antibiotic', price: 120, stock: 50, expiry, rx: true },
  ]);
}
console.log('Seed done.');
await mongoose.disconnect();
