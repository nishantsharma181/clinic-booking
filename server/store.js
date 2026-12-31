// Medicine store, inventory, patient reports aur enquiries
import express from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { User, Medicine, Order, Report, Enquiry } from './models.js';
import { protect, adminOnly, isAdmin } from './auth.js';
import { discountOf } from './more.js';

const router = express.Router();
const fail = (res, status, message) => res.status(status).json({ message });
const validId = id => mongoose.isValidObjectId(id);
const today = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
const restock = items => Promise.all(items.map(i =>
  Medicine.updateOne({ _id: i.medicine }, { $inc: { stock: i.qty } })));

// ---------- Medicines ----------
router.get('/medicines', async (req, res) => {
  res.json(await Medicine.find({ expiry: { $gte: today() } }).sort('name'));
});
router.get('/inventory', protect, adminOnly, async (req, res) => {
  res.json(await Medicine.find().sort('name'));
});
router.post('/medicines', protect, adminOnly, async (req, res) => {
  const { name, category, price, stock, lowAt, expiry, rx } = req.body ?? {};
  res.status(201).json(await Medicine.create({ name, category, price, stock, lowAt, expiry, rx }));
});
router.patch('/medicines/:id/stock', protect, adminOnly, async (req, res) => {
  const add = Number(req.body?.add);
  if (!validId(req.params.id) || !Number.isInteger(add) || add === 0) return fail(res, 400, 'Enter a whole number.');
  const filter = { _id: req.params.id, ...(add < 0 && { stock: { $gte: -add } }) };
  const item = await Medicine.findOneAndUpdate(filter, { $inc: { stock: add } }, { new: true });
  if (!item) return fail(res, 400, 'Stock cannot be changed.');
  res.json(item);
});
router.patch('/medicines/:id/price', protect, adminOnly, async (req, res) => {
  const price = Number(req.body?.price);
  if (!validId(req.params.id) || !(price >= 0)) return fail(res, 400, 'Enter a valid price.');
  res.json(await Medicine.findByIdAndUpdate(req.params.id, { price }, { new: true }));
});
router.delete('/medicines/:id', protect, adminOnly, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 400, 'Invalid id.');
  await Medicine.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted.' });
});

// ---------- Orders (cash on delivery ya demo payment) ----------
router.post('/orders', protect, async (req, res) => {
  const list = Array.isArray(req.body?.items) ? req.body.items : [];
  const address = String(req.body?.address || '').trim();
  const phone = String(req.body?.phone || '').trim();
  const ids = list.map(i => String(i?.id));
  // location optional hai; galat value ho to chhod do
  const { lat, lng } = req.body?.location ?? {};
  const location = Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
    ? { lat, lng } : undefined;
  const bad = !list.length || list.length > 20 || new Set(ids).size !== ids.length
    || list.some(i => !validId(i?.id) || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 10);
  if (bad || address.length < 10 || !/^\d{10}$/.test(phone)) {
    return fail(res, 400, 'Check cart, 10-digit phone and full address.');
  }
  const items = [];
  try {
    for (const { id, qty } of list) {
      // Stock ek hi step me check aur kam hota hai; Rx dawa online nahi bikti
      const m = await Medicine.findOneAndUpdate(
        { _id: id, rx: false, expiry: { $gte: today() }, stock: { $gte: qty } },
        { $inc: { stock: -qty } }, { new: true });
      if (!m) throw Object.assign(new Error('stock'), { soldOut: true });
      items.push({ medicine: m._id, name: m.name, price: m.price, qty });
    }
    const gross = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    // member discount server par hi lagta hai
    const discount = Math.round(gross * discountOf(req.user) / 100);
    const total = gross - discount;
    const payment = req.body?.payment === 'demo' ? 'demo' : 'cod';
    res.status(201).json(await Order.create({ user: req.user._id, items, total, discount, address, phone, location, payment }));
  } catch (err) {
    await restock(items);
    if (err.soldOut) return fail(res, 409, 'Some items are out of stock. Please refresh.');
    throw err;
  }
});
router.get('/orders/mine', protect, async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort('-createdAt'));
});
router.get('/orders', protect, adminOnly, async (req, res) => {
  res.json(await Order.find().populate('user', 'name email').sort('-createdAt'));
});
router.patch('/orders/:id', protect, async (req, res) => {
  const status = String(req.body?.status || '');
  const admin = isAdmin(req.user);
  if (!validId(req.params.id) || !(status === 'cancelled' || (admin && ['packed', 'delivered'].includes(status)))) {
    return fail(res, 400, 'Invalid request.');
  }
  const order = await Order.findOneAndUpdate(
    {
      _id: req.params.id,
      // patient sirf 'placed' order cancel kar sakta hai
      status: { $in: !admin || status === 'packed' ? ['placed'] : ['placed', 'packed'] },
      ...(!admin && { user: req.user._id }),
    },
    { status }, { new: true });
  if (!order) return fail(res, 404, 'Order cannot be changed.');
  if (status === 'cancelled') await restock(order.items);
  res.json(order);
});

// ---------- Patient reports ----------
router.get('/reports/mine', protect, async (req, res) => {
  res.json(await Report.find({ user: req.user._id }).sort('-createdAt'));
});
router.post('/reports', protect, adminOnly, async (req, res) => {
  const user = await User.findOne({ email: String(req.body?.email || '').trim().toLowerCase() });
  if (!user) return fail(res, 404, 'No patient with this email.');
  const { title, notes } = req.body;
  res.status(201).json(await Report.create({ user: user._id, title, notes }));
});

// ---------- Contact / support ----------
const limit = rateLimit({ windowMs: 15 * 60000, limit: 5, message: { message: 'Too many messages. Try later.' } });
router.post('/enquiries', limit, async (req, res) => {
  const { name, email, message } = req.body ?? {};
  await Enquiry.create({ name, email, message });
  res.status(201).json({ message: 'Message sent. We will contact you.' });
});
router.get('/enquiries', protect, adminOnly, async (req, res) => {
  res.json(await Enquiry.find().sort('-createdAt').limit(50));
});

export default router;
