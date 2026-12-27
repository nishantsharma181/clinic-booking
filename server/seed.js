// Ek baar chalao: npm run seed  (admin account aur sample services banata hai)
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User, Service } from './models.js';

const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.startsWith('change') || ADMIN_PASSWORD.length < 8) {
  console.error('Set ADMIN_EMAIL and an 8+ character ADMIN_PASSWORD in server/.env');
  process.exit(1);
}

await mongoose.connect(MONGO_URI);
await User.findOneAndUpdate(
  { email: ADMIN_EMAIL.toLowerCase() },
  { name: 'Admin', password: await bcrypt.hash(ADMIN_PASSWORD, 10), role: 'admin' },
  { upsert: true },
);
if (await Service.countDocuments() === 0) {
  await Service.create([
    { name: 'General Checkup', description: 'Routine health check and doctor consultation.', price: 400 },
    { name: 'Dental Care', description: 'Teeth cleaning, cavity check and advice.', price: 600 },
    { name: 'Skin Consultation', description: 'Help for acne, allergy and other skin concerns.', price: 500 },
  ]);
}
console.log('Seed done.');
await mongoose.disconnect();
