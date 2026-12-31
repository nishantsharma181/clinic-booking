// Doctor dashboard, super admin panel, rating aur website settings
import express from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User, Doctor, Appointment, LoginLog, Setting } from './models.js';
import { protect, superOnly, doctorOnly } from './auth.js';

const router = express.Router();
const fail = (res, status, message) => res.status(status).json({ message });
const validId = id => mongoose.isValidObjectId(id);
const clean = (value, max) => String(value || '').trim().slice(0, max);

// ---------- Doctor ----------
router.get('/doctor/appointments', protect, doctorOnly, async (req, res) => {
  if (!req.user.doctorId) return res.json([]);
  res.json(await Appointment.find({ doctorId: req.user.doctorId })
    .populate('user', 'name phone dob').sort({ date: -1, slot: 1 }));
});
router.patch('/doctor/appointments/:id', protect, doctorOnly, async (req, res) => {
  const status = String(req.body?.status || '');
  if (!validId(req.params.id) || !['confirmed', 'cancelled'].includes(status)) return fail(res, 400, 'Invalid request.');
  const item = await Appointment.findOneAndUpdate(
    { _id: req.params.id, doctorId: req.user.doctorId, status: { $in: status === 'confirmed' ? ['pending'] : ['pending', 'confirmed'] } },
    { status }, { new: true });
  if (!item || !req.user.doctorId) return fail(res, 404, 'Appointment cannot be changed.');
  res.json(item);
});
// Prescription likhne par visit complete ho jata hai
router.post('/doctor/appointments/:id/prescription', protect, doctorOnly, async (req, res) => {
  const prescription = {
    diagnosis: clean(req.body?.diagnosis, 300), medicines: clean(req.body?.medicines, 1000), advice: clean(req.body?.advice, 500),
    date: new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10),
  };
  if (!req.user.doctorId || !validId(req.params.id) || !prescription.medicines) return fail(res, 400, 'Write the medicines.');
  // aage ki tareekh wali visit complete nahi ho sakti
  const item = await Appointment.findOneAndUpdate(
    { _id: req.params.id, doctorId: req.user.doctorId, status: { $in: ['confirmed', 'completed'] }, date: { $lte: prescription.date } },
    { status: 'completed', prescription }, { new: true });
  if (!item) return fail(res, 404, 'Confirm the appointment first. Future visits cannot be completed.');
  res.json(item);
});

// ---------- Rating: sirf apni completed visit, ek hi baar ----------
router.post('/appointments/:id/rate', protect, async (req, res) => {
  const stars = Number(req.body?.stars);
  if (!validId(req.params.id) || !Number.isInteger(stars) || stars < 1 || stars > 5) return fail(res, 400, 'Choose 1 to 5 stars.');
  const item = await Appointment.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: 'completed', 'rating.stars': null },
    { rating: { stars, comment: clean(req.body?.comment, 200) } }, { new: true });
  if (!item) return fail(res, 404, 'You can rate a completed visit only once.');
  res.json(item);
});
router.get('/reviews', async (req, res) => {
  const list = await Appointment.find({ 'rating.stars': { $gte: 4 }, 'rating.comment': { $nin: ['', null] } })
    .sort('-updatedAt').limit(6);
  res.json(list.map(a => ({ stars: a.rating.stars, comment: a.rating.comment, doctor: a.doctorName }))); // patient ka naam nahi bhejte
});

// ---------- Website settings ----------
const FIELDS = ['phone', 'email', 'address', 'hours', 'notice', 'regNo', 'gstNo', 'empanel', 'facebook', 'instagram', 'youtube', 'certName', 'certQual', 'certRegNo', 'certValidTill'];
const read = async () => {
  const s = await Setting.findOne({ key: 'site' });
  return Object.fromEntries(FIELDS.filter(f => s?.[f] != null).map(f => [f, s[f]]));
};
router.get('/settings', async (req, res) => {
  const data = await read();
  // expire ho chuka certificate website par nahi jata
  const today = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
  if (!(data.certValidTill >= today)) for (const f of ['certName', 'certQual', 'certRegNo', 'certValidTill']) delete data[f];
  res.json(data);
});
router.get('/super/settings', protect, superOnly, async (req, res) => res.json(await read()));
router.put('/settings', protect, superOnly, async (req, res) => {
  const data = Object.fromEntries(FIELDS.map(f => [f, clean(req.body?.[f], f === 'phone' ? 20 : 200)]));
  if (!/^\d{10}$/.test(data.phone) || !data.address || !data.email || !data.hours) return fail(res, 400, 'Fill phone (10 digits), email, address and hours.');
  if (['facebook', 'instagram', 'youtube'].some(f => data[f] && !data[f].startsWith('https://'))) return fail(res, 400, 'Social links must start with https://');
  await Setting.findOneAndUpdate({ key: 'site' }, data, { upsert: true, runValidators: true });
  res.json(data);
});

// ---------- Super admin (password kabhi bahar nahi jata) ----------
router.get('/super/users', protect, superOnly, async (req, res) => {
  res.json(await User.find().select('-password').sort('-createdAt'));
});
router.get('/super/logins', protect, superOnly, async (req, res) => {
  res.json(await LoginLog.find().sort('-at').limit(100));
});
router.post('/super/users', protect, superOnly, async (req, res) => {
  const name = clean(req.body?.name, 60);
  const email = clean(req.body?.email, 120).toLowerCase();
  const password = String(req.body?.password || '');
  const role = String(req.body?.role || '');
  if (!name || !email || password.length < 8 || !['doctor', 'admin'].includes(role)) return fail(res, 400, 'Name, email, 8+ character password and role required.');
  if (await User.exists({ email })) return fail(res, 409, 'Email already registered.');
  let doctorId;
  if (role === 'doctor') {
    const id = String(req.body?.doctorId || '');
    const doctor = validId(id) && await Doctor.findById(id);
    if (!doctor) return fail(res, 400, 'Choose the doctor profile.');
    doctorId = doctor._id;
  }
  await User.create({ name, email, role, doctorId, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ message: 'Account created.' });
});
// apna khud ka account band/delete nahi kar sakte
const other = (req, res, next) =>
  validId(req.params.id) && String(req.user._id) !== req.params.id ? next() : fail(res, 400, 'Not allowed on your own account.');
router.patch('/super/users/:id', protect, superOnly, other, async (req, res) => {
  const change = {};
  if (typeof req.body?.active === 'boolean') change.active = req.body.active;
  if (req.body?.password !== undefined) {
    const password = String(req.body.password);
    if (password.length < 8) return fail(res, 400, 'Password needs 8+ characters.');
    change.password = await bcrypt.hash(password, 10);
  }
  if (!Object.keys(change).length) return fail(res, 400, 'Nothing to change.');
  const user = await User.findByIdAndUpdate(req.params.id, change, { new: true });
  if (!user) return fail(res, 404, 'User not found.');
  res.json({ message: 'Saved.' });
});
router.delete('/super/users/:id', protect, superOnly, other, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted.' });
});

export default router;
