// Profile, family, doctor ki chhutti, call back request aur ek baar ka sample data
import express from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { User, Doctor, Service, Appointment, Callback, Setting } from './models.js';
import { protect, adminOnly, doctorOnly } from './auth.js';

const router = express.Router();
const fail = (res, status, message) => res.status(status).json({ message });
const validId = id => mongoose.isValidObjectId(id);
const clean = (value, max) => String(value || '').trim().slice(0, max);
const today = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
export const RELATIONS = ['Mother', 'Father', 'Spouse', 'Child', 'Brother', 'Sister', 'Grandparent', 'Other'];

// ---------- Apni profile aur family ----------
const profile = u => ({
  name: u.name, email: u.email, plan: u.plan?.until >= today() ? u.plan : null, phone: u.phone || '', pincode: u.pincode || '', dob: u.dob || '',
  family: (u.family || []).map(f => ({ _id: f._id, name: f.name, relation: f.relation, age: f.age })),
});
router.get('/me', protect, async (req, res) => res.json(profile(req.user)));
router.patch('/me', protect, async (req, res) => {
  const name = clean(req.body?.name, 60), phone = clean(req.body?.phone, 10), pincode = clean(req.body?.pincode, 6);
  if (!name || !/^\d{10}$/.test(phone) || !/^[1-9]\d{5}$/.test(pincode)) return fail(res, 400, 'Enter name, 10-digit phone and 6-digit pincode.');
  res.json(profile(await User.findByIdAndUpdate(req.user._id, { name, phone, pincode }, { new: true })));
});
router.post('/me/family', protect, async (req, res) => {
  const name = clean(req.body?.name, 60), relation = clean(req.body?.relation, 20), age = Number(req.body?.age);
  if (!name || !RELATIONS.includes(relation) || req.body?.age === '' || !Number.isInteger(age) || age < 0 || age > 120) {
    return fail(res, 400, 'Enter name, relation and age.');
  }
  const family = [...(req.user.family || [])];
  if (family.length >= 8) return fail(res, 400, 'You can add up to 8 members.');
  family.push({ name, relation, age });
  res.status(201).json(profile(await User.findByIdAndUpdate(req.user._id, { family }, { new: true })));
});
router.delete('/me/family/:id', protect, async (req, res) => {
  const family = (req.user.family || []).filter(f => String(f._id) !== req.params.id);
  res.json(profile(await User.findByIdAndUpdate(req.user._id, { family }, { new: true })));
});

// ---------- Doctor ki chhutti ----------
const myDoctor = req => req.user.doctorId && Doctor.findById(req.user.doctorId);
router.get('/doctor/leaves', protect, doctorOnly, async (req, res) => {
  const doctor = await myDoctor(req);
  res.json((doctor?.leaves || []).filter(d => d >= today()).sort());
});
router.post('/doctor/leaves', protect, doctorOnly, async (req, res) => {
  const date = clean(req.body?.date, 10);
  const doctor = await myDoctor(req);
  if (!doctor || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || date < today()) return fail(res, 400, 'Choose today or a future date.');
  const leaves = [...new Set([...(doctor.leaves || []).filter(d => d >= today()), date])].sort();
  await Doctor.findByIdAndUpdate(doctor._id, { leaves });
  // us din ki purani bookings apne aap cancel nahi hoti, doctor ko ginti batate hain
  const booked = await Appointment.countDocuments({ doctorId: doctor._id, date, status: { $in: ['pending', 'confirmed'] } });
  res.status(201).json({ leaves, booked });
});
router.delete('/doctor/leaves/:date', protect, doctorOnly, async (req, res) => {
  const doctor = await myDoctor(req);
  if (!doctor) return fail(res, 404, 'Doctor profile not found.');
  const leaves = (doctor.leaves || []).filter(d => d !== req.params.date && d >= today());
  await Doctor.findByIdAndUpdate(doctor._id, { leaves });
  res.json({ leaves });
});

// ---------- Weekly off (doctor khud ya admin) ----------
const days = value => (Array.isArray(value) && value.every(n => Number.isInteger(n) && n >= 0 && n <= 6) ? [...new Set(value)].sort() : null);
async function saveOff(res, id, value) {
  const offDays = days(value);
  if (!offDays || offDays.length > 6) return fail(res, 400, 'Choose up to 6 days.');
  const doctor = validId(id) && await Doctor.findByIdAndUpdate(id, { offDays }, { new: true });
  if (!doctor) return fail(res, 404, 'Doctor profile not found.');
  res.json({ offDays });
}
router.get('/doctor/offdays', protect, doctorOnly, async (req, res) => res.json((await myDoctor(req))?.offDays || []));
router.put('/doctor/offdays', protect, doctorOnly, (req, res) => saveOff(res, String(req.user.doctorId || ''), req.body?.offDays));
router.put('/doctors/:id/offdays', protect, adminOnly, (req, res) => saveOff(res, req.params.id, req.body?.offDays));

// ---------- Call back request ----------
const limit = rateLimit({ windowMs: 15 * 60000, limit: 5, message: { message: 'Too many requests. Try later.' } });
router.post('/callbacks', limit, async (req, res) => {
  const name = clean(req.body?.name, 60), phone = clean(req.body?.phone, 10), topic = clean(req.body?.topic, 100);
  if (!name || !/^\d{10}$/.test(phone)) return fail(res, 400, 'Enter your name and 10-digit phone number.');
  await Callback.create({ name, phone, topic });
  res.status(201).json({ message: 'Request received. The clinic will call you.' });
});
router.get('/callbacks', protect, adminOnly, async (req, res) => {
  res.json(await Callback.find().sort('-createdAt').limit(50));
});
router.patch('/callbacks/:id', protect, adminOnly, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 400, 'Invalid id.');
  res.json(await Callback.findByIdAndUpdate(req.params.id, { done: true }, { new: true }));
});

// ---------- Sample data: ek hi baar banta hai, admin delete kare to wapas nahi aata ----------
export async function seedExtras() {
  if (await Setting.findOne({ key: 'seed-v4' })) return;
  await Service.create([
    { name: 'Basic Health Checkup (Sample)', price: 799, category: 'package', description: 'A simple yearly check.', includes: ['Blood sugar', 'Blood pressure', 'CBC', 'Doctor consultation'] },
    { name: 'Full Body Checkup (Sample)', price: 1999, category: 'package', description: 'A wider set of tests.', includes: ['CBC', 'Lipid profile', 'Liver function', 'Kidney function', 'Thyroid', 'Doctor consultation'] },
    { name: 'Diabetes Care (Sample)', price: 999, category: 'package', description: 'For sugar monitoring.', includes: ['Fasting sugar', 'HbA1c', 'Kidney function', 'Diet advice'] },
  ]);
  const have = (await Doctor.find().lean()).map(d => d.specialty);
  const add = [['Gupta', 'Pediatrician', 7, 500], ['Singh', 'Ophthalmologist', 9, 500], ['Mishra', 'Physiotherapist', 5, 450], ['Saxena', 'Gynecologist', 11, 700], ['Agarwal', 'Cardiologist', 12, 800]]
    .filter(([, specialty]) => !have.includes(specialty))
    .map(([last, specialty, experience, fee]) => ({ name: `Dr. Sample ${last}`, specialty, experience, fee, about: 'Sample profile.' }));
  if (add.length) await Doctor.create(add);
  await Setting.create({ key: 'seed-v4' });
}

export default router;
