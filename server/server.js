import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { User, Service, Appointment, Doctor, LoginLog } from './models.js';
import extra, { RELATIONS, seedExtras } from './extra.js';
import more from './more.js';
import { createToken, protect, adminOnly } from './auth.js';
import store from './store.js';
import panel from './panel.js';

const SLOTS = ['10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '16:00', '16:30', '17:00', '17:30'];
const ACTIVE = ['pending', 'confirmed'];
const TAKEN = [...ACTIVE, 'completed']; // ye slot dobara book nahi hote

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.startsWith('change')) {
  console.error('Set a strong JWT_SECRET in server/.env');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
// prescription photo ke liye bada limit sirf isi raaste par
app.use('/api/rx', express.json({ limit: '1mb' }));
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
const isOff = (doctor, date) => Boolean(doctor?.leaves?.includes(date) || doctor?.offDays?.includes(new Date(`${date}T00:00:00Z`).getUTCDay()));
const todayIST = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);

// ---------- Auth ----------
const authLimit = rateLimit({ windowMs: 15 * 60000, limit: 30, message: { message: 'Too many attempts. Try later.' } });

// Janm tareekh asli ho, 1900 ke baad aur aaj se pehle
const validDob = dob => /^\d{4}-\d{2}-\d{2}$/.test(dob) && !Number.isNaN(Date.parse(dob))
  && new Date(dob).toISOString().slice(0, 10) === dob && dob > '1900-01-01' && new Date(dob) < new Date();

app.post('/api/auth/register', authLimit, async (req, res) => {
  const text = key => String(req.body?.[key] || '').trim();
  const [name, phone, pincode, dob] = ['name', 'phone', 'pincode', 'dob'].map(text);
  const email = text('email').toLowerCase();
  const password = String(req.body?.password || '');
  if (!name || !email || password.length < 8) return fail(res, 400, 'Name, email and 8+ character password required.');
  if (!/^\d{10}$/.test(phone)) return fail(res, 400, 'Enter a 10-digit phone number.');
  if (!/^[1-9]\d{5}$/.test(pincode)) return fail(res, 400, 'Enter a 6-digit pincode.');
  if (!validDob(dob)) return fail(res, 400, 'Enter a valid date of birth.');
  if (await User.exists({ email })) return fail(res, 409, 'Email already registered.');
  // role yahan se kabhi nahi liya jata: signup se sirf patient banta hai
  const user = await User.create({ name, email, phone, pincode, dob, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

app.post('/api/auth/login', authLimit, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 120);
  const portal = String(req.body?.portal || 'patient');
  const user = await User.findOne({ email });
  const ok = Boolean(user && user.active !== false && user.role === portal
    && await bcrypt.compare(String(req.body?.password || ''), user.password));
  await LoginLog.create({ email, role: portal.slice(0, 20), ok });
  if (!ok) return fail(res, 401, 'Wrong email or password for this login type.');
  await User.updateOne({ _id: user._id }, { lastLogin: new Date() });
  res.json({ token: createToken(user), user: publicUser(user) });
});

// ---------- Services ----------
app.get('/api/services', async (req, res) => res.json(await Service.find().sort('createdAt')));

app.post('/api/services', protect, adminOnly, async (req, res) => {
  const { name, description, price } = req.body ?? {};
  const category = req.body?.category === 'package' ? 'package' : 'consult';
  const includes = (Array.isArray(req.body?.includes) ? req.body.includes : []).map(x => String(x).trim().slice(0, 60)).filter(Boolean).slice(0, 15);
  res.status(201).json(await Service.create({ name, description, price, category, includes }));
});

app.patch('/api/services/:id', protect, adminOnly, async (req, res) => {
  const price = Number(req.body?.price);
  if (!validId(req.params.id) || !(price >= 0)) return fail(res, 400, 'Enter a valid price.');
  res.json(await Service.findByIdAndUpdate(req.params.id, { price }, { new: true }));
});

app.delete('/api/services/:id', protect, adminOnly, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 400, 'Invalid id.');
  await Service.findByIdAndDelete(req.params.id);
  res.json({ message: 'Service deleted.' });
});

// ---------- Doctors ----------
app.get('/api/doctors', async (req, res) => {
  const today = todayIST();
  const [doctors, rated, taken] = await Promise.all([
    Doctor.find().sort('name').lean(),
    Appointment.find({ 'rating.stars': { $gte: 1 } }).select('doctorId rating').lean(),
    Appointment.find({ date: today, status: { $in: TAKEN } }).select('doctorId slot').lean(),
  ]);
  res.json(doctors.map(d => {
    const stars = rated.filter(a => String(a.doctorId) === String(d._id)).map(a => a.rating.stars);
    const booked = taken.filter(a => String(a.doctorId) === String(d._id)).map(a => a.slot);
    const nextSlot = isOff(d, today) ? '' : SLOTS.find(t => !booked.includes(t) && isFuture(today, t)) || '';
    return { ...d, nextSlot, ratings: stars.length, stars: stars.length ? Math.round(stars.reduce((x, y) => x + y, 0) / stars.length * 10) / 10 : 0 };
  }));
});
app.post('/api/doctors', protect, adminOnly, async (req, res) => {
  const { name, specialty, experience, fee, timing, phone, about, photo } = req.body ?? {};
  res.status(201).json(await Doctor.create({ name, specialty, experience, fee, timing, phone, about, photo }));
});
app.patch('/api/doctors/:id', protect, adminOnly, async (req, res) => {
  const fee = Number(req.body?.fee);
  const timing = String(req.body?.timing || '').trim().slice(0, 60);
  if (!validId(req.params.id) || !(fee >= 0) || !timing) return fail(res, 400, 'Enter fee and timing.');
  res.json(await Doctor.findByIdAndUpdate(req.params.id, { fee, timing }, { new: true }));
});
app.delete('/api/doctors/:id', protect, adminOnly, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 400, 'Invalid id.');
  await Doctor.findByIdAndDelete(req.params.id);
  res.json({ message: 'Doctor deleted.' });
});

// ---------- Appointments ----------
// Token = din ke slot ka number (badalta nahi); ahead = usi doctor ke pehle wale patient
async function withToken(a) {
  const ahead = ACTIVE.includes(a.status)
    ? await Appointment.countDocuments({ doctorId: a.doctorId, date: a.date, slot: { $lt: a.slot }, status: { $in: ACTIVE } })
    : 0;
  // aaj ki booking me: doctor kis token tak dekh chuke hain
  let serving = 0;
  if (ACTIVE.includes(a.status) && a.date === todayIST()) {
    const done = await Appointment.find({ doctorId: a.doctorId, date: a.date, status: 'completed' }).select('slot').lean();
    serving = Math.max(0, ...done.map(d => SLOTS.indexOf(d.slot) + 1));
  }
  return { ...a, token: SLOTS.indexOf(a.slot) + 1, ahead, serving };
}
app.get('/api/slots', async (req, res) => {
  const date = String(req.query.date || '');
  if (!validDate(date)) return fail(res, 400, 'Choose a date within the next 60 days.');
  const doctorId = validId(req.query.doctorId) ? req.query.doctorId : null;
  const doctor = doctorId && await Doctor.findById(doctorId);
  const leave = isOff(doctor, date);
  const booked = await Appointment.find({ doctorId, date, status: { $in: TAKEN } }).distinct('slot');
  res.json(SLOTS.map(time => ({ time, leave, available: !leave && !booked.includes(time) && isFuture(date, time) })));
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
  if (isOff(doctor, date)) return fail(res, 409, 'The doctor is on leave that day. Choose another date.');
  const who = {};
  if (req.body?.patient) {
    const name = String(req.body.patient.name || '').trim().slice(0, 60);
    const relation = String(req.body.patient.relation || '');
    const age = Number(req.body.patient.age);
    if (!name || !RELATIONS.includes(relation) || !Number.isInteger(age) || age < 0 || age > 120) return fail(res, 400, 'Check the family member details.');
    Object.assign(who, { patientName: name, patientRelation: relation, patientAge: age });
  }
  try {
    const appointment = await Appointment.create({
      ...who,
      user: req.user._id, doctorId: doctor._id, doctorName: doctor.name, serviceName: service.name, price: service.price, date, slot, payment: req.body?.payment === 'demo' ? 'demo' : 'clinic',
    });
    res.status(201).json(await withToken(appointment.toObject()));
  } catch (err) {
    if (err.code === 11000) return fail(res, 409, 'This slot was just booked. Choose another.');
    throw err;
  }
});

app.get('/api/appointments/mine', protect, async (req, res) => {
  const list = await Appointment.find({ user: req.user._id }).sort({ date: -1, slot: -1 }).lean();
  res.json(await Promise.all(list.map(withToken)));
});

// Cancel kiye bina date/time badlo; badalne par dobara confirm karna padta hai
app.patch('/api/appointments/:id/reschedule', protect, async (req, res) => {
  const date = String(req.body?.date || '');
  const slot = String(req.body?.slot || '');
  if (!validId(req.params.id) || !validDate(date) || !SLOTS.includes(slot) || !isFuture(date, slot)) return fail(res, 400, 'Choose a valid date and time.');
  const mine = { _id: req.params.id, user: req.user._id, status: { $in: ACTIVE } };
  const old = await Appointment.findOne(mine);
  if (!old) return fail(res, 404, 'Appointment not found.');
  const doctor = await Doctor.findById(old.doctorId);
  if (isOff(doctor, date)) return fail(res, 409, 'The doctor is on leave that day. Choose another date.');
  try {
    const item = await Appointment.findOneAndUpdate(mine, { date, slot, status: 'pending' }, { new: true });
    res.json(await withToken(item.toObject()));
  } catch (err) {
    if (err.code === 11000) return fail(res, 409, 'This slot is already booked. Choose another.');
    throw err;
  }
});

// QR scan: sirf admin ya usi doctor ko booking dikhti hai
app.get('/api/appointments/check/:id', protect, async (req, res) => {
  const item = validId(req.params.id) && await Appointment.findById(req.params.id).populate('user', 'name phone').lean();
  const allowed = item && (['admin', 'superadmin'].includes(req.user.role)
    || (req.user.role === 'doctor' && String(item.doctorId) === String(req.user.doctorId)));
  if (!allowed) return fail(res, 404, 'Booking not found, or you cannot see it.');
  res.json(await withToken(item));
});

// Clinic ki TV screen: sirf token number, patient ka naam nahi
app.get('/api/queue', async (req, res) => {
  const [doctors, list] = await Promise.all([
    Doctor.find().sort('name').lean(),
    Appointment.find({ date: todayIST(), status: { $in: TAKEN } }).select('doctorId slot status').lean(),
  ]);
  const token = a => SLOTS.indexOf(a.slot) + 1;
  res.json(doctors.map(d => {
    const mine = list.filter(a => String(a.doctorId) === String(d._id));
    const done = mine.filter(a => a.status === 'completed').map(token);
    const waiting = mine.filter(a => a.status === 'confirmed').map(token).sort((x, y) => x - y);
    return { name: d.name, specialty: d.specialty, seen: done.length ? Math.max(...done) : 0, next: waiting[0] || 0, waiting: waiting.length };
  }).filter(d => d.seen || d.waiting));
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
app.use('/api', panel);
app.use('/api', extra);
app.use('/api', more);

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
  }
  await seedExtras(); // naye sample packages aur doctors, sirf ek baar
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
} catch (err) {
  console.error('Startup failed:', err.message);
  process.exit(1);
}
