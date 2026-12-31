// Prescription upload, medicine membership aur health articles
import express from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { User, RxUpload, Article } from './models.js';
import { protect, adminOnly, isAdmin } from './auth.js';

const router = express.Router();
const fail = (res, status, message) => res.status(status).json({ message });
const validId = id => mongoose.isValidObjectId(id);
const clean = (value, max) => String(value || '').trim().slice(0, max);
const today = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);

// ---------- Membership (sample plans, demo payment) ----------
export const PLANS = [
  { name: 'Silver', price: 199, discount: 5 },
  { name: 'Gold', price: 499, discount: 10 },
];
export const discountOf = user => (user.plan?.until >= today() ? PLANS.find(p => p.name === user.plan.name)?.discount || 0 : 0);
router.get('/plans', (req, res) => res.json(PLANS));
router.post('/membership', protect, async (req, res) => {
  const plan = PLANS.find(p => p.name === req.body?.plan);
  if (!plan) return fail(res, 400, 'Choose a plan.');
  const until = new Date(Date.now() + 5.5 * 3600000 + 365 * 86400000).toISOString().slice(0, 10);
  await User.findByIdAndUpdate(req.user._id, { plan: { name: plan.name, until } });
  res.status(201).json({ name: plan.name, until });
});

// ---------- Prescription upload ----------
const limit = rateLimit({ windowMs: 60 * 60000, limit: 10, message: { message: 'Too many uploads. Try later.' } });
const publicRx = r => ({ _id: r._id, note: r.note, reply: r.reply, status: r.status, createdAt: r.createdAt, user: r.user });
router.post('/rx', limit, protect, async (req, res) => {
  const image = String(req.body?.image || '');
  if (image.length > 900000 || !/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(image)) return fail(res, 400, 'Upload a JPG or PNG photo (small size).');
  if (await RxUpload.countDocuments({ user: req.user._id, status: 'pending' }) >= 3) return fail(res, 409, 'You already have 3 prescriptions waiting.');
  await RxUpload.create({ user: req.user._id, image, note: clean(req.body?.note, 200) });
  res.status(201).json({ message: 'Prescription sent. The pharmacy will check it.' });
});
// list me photo nahi bhejte (bhaari hoti hai)
router.get('/rx/mine', protect, async (req, res) => {
  res.json((await RxUpload.find({ user: req.user._id }).select('-image').sort('-createdAt').limit(20)).map(publicRx));
});
router.get('/rx', protect, adminOnly, async (req, res) => {
  res.json((await RxUpload.find().select('-image').populate('user', 'name phone').sort('-createdAt').limit(50)).map(publicRx));
});
router.get('/rx/:id/image', protect, async (req, res) => {
  const item = validId(req.params.id) && await RxUpload.findById(req.params.id);
  if (!item || !(isAdmin(req.user) || String(item.user) === String(req.user._id))) return fail(res, 404, 'Not found.');
  res.json({ image: item.image });
});
router.patch('/rx/:id', protect, adminOnly, async (req, res) => {
  const status = String(req.body?.status || '');
  if (!validId(req.params.id) || !['approved', 'rejected'].includes(status)) return fail(res, 400, 'Invalid request.');
  await RxUpload.findByIdAndUpdate(req.params.id, { status, reply: clean(req.body?.reply, 200) });
  res.json({ message: 'Saved.' });
});

// ---------- Health articles ----------
router.get('/articles', async (req, res) => res.json(await Article.find().sort('-createdAt').limit(30)));
router.post('/articles', protect, adminOnly, async (req, res) => {
  const title = clean(req.body?.title, 100), body = clean(req.body?.body, 3000);
  if (!title || !body) return fail(res, 400, 'Write a title and text.');
  res.status(201).json(await Article.create({ title, body }));
});
router.delete('/articles/:id', protect, adminOnly, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 400, 'Invalid id.');
  await Article.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted.' });
});

export default router;
