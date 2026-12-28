import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { User, Service, Appointment, Doctor } from './models.js';
import { createToken, protect, adminOnly } from './auth.js';
import store from './store.js';

const SLOTS = ['10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '16:00', '16:30', '17:00', '17:30'];
const ACTIVE = ['pending', 'confirmed'];

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.startsWith('change')) {
  console.error('Set a strong JWT_SECRET in server/.env');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));

const fail = (res, status, message) => res.status(status).json({ message });
const publicUser = u => ({ name: u.name, email: u.email, role: u.role });
const validId = id => mongoose.isValidObjectId(id);

// YYYY-MM-DD jo asli date ho aur aaj se 60 din ke andar ho (IST)
function validDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date) return false;
  const today = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
  return date >= today && d - new Date(`${today}T00:00:00Z`) <= 60 * 86400000;
}
const isFuture = (date, slot) => new Date(`${date}T${slot}:00+05:30`) > new Date();

// ---------- Auth ----------
const authLimit = rateLimit({ windowMs: 15 * 60000, limit: 30, message: { message: 'Too many attempts. Try later.' } });

app.post('/api/auth/register', authLimit, async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!name || !email || password.length < 8) return fail(res, 400, 'Name, email and 8+ character password required.');
  if (await User.exists({ email })) return fail(res, 409, 'Email already registered.');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

app.post('/api/auth/login', authLimit, async (req, res) => {
  const user = await User.findOne({ email: String(req.body?.email || '').trim().toLowerCase() });
  const ok = user && await bcrypt.compare(String(req.body?.password || ''), user.password);
  if (!ok) return fail(res, 401, 'Wrong email or password.');
  res.json({ token: createToken(user), user: publicUser(user) });
});

// ---------- Services ----------
app.get('/api/services', async (req, res) => res.json(await Service.find().sort('createdAt')));

app.post('/api/services', protect, adminOnly, async (req, res) => {
  const { name, description, price } = req.body ?? {};
  res.status(201).json(await Service.create({ name, description, price }));
});

app.delete('/api/services/:id', protect, adminOnly, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 400, 'Invalid id.');
  await Service.findByIdAndDelete(req.params.id);
  res.json({ message: 'Service deleted.' });
});

// ---------- Doctors ----------
app.get('/api/doctors', async (req, res) => res.json(await Doctor.find().sort('name')));
app.post('/api/doctors', protect, adminOnly, async (req, res) => {
  const { name, specialty, experience, fee, timing, phone, about, photo } = req.body ?? {};
  res.status(201).json(await Doctor.create({ name, specialty, experience, fee, timing, phone, about, photo }));
});
app.delete('/api/doctors/:id', protect, adminOnly, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 400, 'Invalid id.');
  await Doctor.findByIdAndDelete(req.params.id);
  res.json({ message: 'Doctor deleted.' });
});

// ---------- Appointments ----------
app.get('/api/slots', async (req, res) => {
  const date = String(req.query.date || '');
  if (!validDate(date)) return fail(res, 400, 'Choose a date within the next 60 days.');
  const booked = await Appointment.find({ doctorId: validId(req.query.doctorId) ? req.query.doctorId : null, date, status: { $in: ACTIVE } }).distinct('slot');
  res.json(SLOTS.map(time => ({ time, available: !booked.includes(time) && isFuture(date, time) })));
});

app.post('/api/appointments', protect, async (req, res) => {
  const serviceId = String(req.body?.serviceId || '');
  const date = String(req.body?.date || '');
  const slot = String(req.body?.slot || '');
  const service = validId(serviceId) && await Service.findById(serviceId);
  const doctorId = String(req.body?.doctorId || '');
  const doctor = validId(doctorId) && await Doctor.findById(doctorId);
  if (!doctor || !service || !validDate(date) || !SLOTS.includes(slot) || !isFuture(date, slot)) {
    return fail(res, 400, 'Please choose a valid doctor, service, date and time.');
  }
  try {
    const appointment = await Appointment.create({
      user: req.user._id, doctorId: doctor._id, doctorName: doctor.name, serviceName: service.name, price: service.price, date, slot,
    });
    res.status(201).json(appointment);
  } catch (err) {
    if (err.code === 11000) return fail(res, 409, 'This slot was just booked. Choose another.');
    throw err;
  }
});

app.get('/api/appointments/mine', protect, async (req, res) => {
  res.json(await Appointment.find({ user: req.user._id }).sort({ date: -1, slot: -1 }));
});

app.patch('/api/appointments/:id/cancel', protect, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 400, 'Invalid id.');
  const item = await Appointment.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: { $in: ACTIVE } },
    { status: 'cancelled' }, { new: true },
  );
  if (!item) return fail(res, 404, 'Appointment not found.');
  res.json(item);
});

app.get('/api/appointments', protect, adminOnly, async (req, res) => {
  res.json(await Appointment.find().populate('user', 'name email').sort({ date: -1, slot: -1 }));
});

app.patch('/api/appointments/:id/status', protect, adminOnly, async (req, res) => {
  const status = String(req.body?.status || '');
  if (!validId(req.params.id) || !['confirmed', 'cancelled'].includes(status)) return fail(res, 400, 'Invalid request.');
  const from = status === 'confirmed' ? ['pending'] : ACTIVE;
  const item = await Appointment.findOneAndUpdate(
    { _id: req.params.id, status: { $in: from } }, { status }, { new: true },
  );
  if (!item) return fail(res, 404, 'Appointment cannot be changed.');
  res.json(item);
});

app.use('/api', store);

// Express 5 async errors yahan aate hain
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return fail(res, 400, 'Please check the details.');
  if (err.code === 11000) return fail(res, 409, 'Already exists.');
  console.error(err);
  fail(res, err.status || 500, 'Something went wrong.');
});

try {
  await mongoose.connect(process.env.MONGO_URI);
  await User.init();
  await Appointment.syncIndexes(); // purana date+slot index hata kar doctor wala banata hai
  if (await Doctor.countDocuments() === 0) {
    await Doctor.create([
      { name: 'Dr. Sample Sharma', specialty: 'General Physician', experience: 8, fee: 400, about: 'Sample profile.' },
      { name: 'Dr. Sample Verma', specialty: 'Dentist', experience: 6, fee: 600, about: 'Sample profile.' },
      { name: 'Dr. Sample Khan', specialty: 'Dermatologist', experience: 10, fee: 500, about: 'Sample profile.' },
    ]);
  } // unique index pehle ban jaye
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
} catch (err) {
  console.error('Startup failed:', err.message);
  process.exit(1);
}
