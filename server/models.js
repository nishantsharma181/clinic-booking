import mongoose from 'mongoose';

const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^\S+@\S+\.\S+$/ },
  password: { type: String, required: true },
  role: { type: String, enum: ['patient', 'admin'], default: 'patient' },
}, { timestamps: true }));

export const Service = model('Service', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  description: { type: String, trim: true, maxlength: 200, default: '' },
  price: { type: Number, required: true, min: 0 },
}, { timestamps: true }));

const appointmentSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  serviceName: { type: String, required: true },
  price: { type: Number, required: true },
  date: { type: String, required: true },
  slot: { type: String, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
}, { timestamps: true });

// Ek doctor: active booking me ek date + slot sirf ek baar (cancelled ko chhod kar)
appointmentSchema.index(
  { date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ['pending', 'confirmed'] } } },
);

export const Appointment = model('Appointment', appointmentSchema);

export const Medicine = model('Medicine', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: String, trim: true, maxlength: 40, default: 'General' },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  lowAt: { type: Number, min: 0, default: 10 },
  expiry: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  rx: { type: Boolean, default: false },
}, { timestamps: true }));

export const Order = model('Order', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ medicine: Schema.Types.ObjectId, name: String, price: Number, qty: Number }],
  total: Number,
  address: { type: String, maxlength: 300 },
  phone: String,
  location: { lat: Number, lng: Number },
  status: { type: String, enum: ['placed', 'delivered', 'cancelled'], default: 'placed' },
}, { timestamps: true }));

export const Report = model('Report', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, maxlength: 100 },
  notes: { type: String, required: true, maxlength: 2000 },
}, { timestamps: true }));

export const Enquiry = model('Enquiry', new Schema({
  name: { type: String, required: true, maxlength: 60 },
  email: { type: String, required: true, maxlength: 120, match: /^\S+@\S+\.\S+$/ },
  message: { type: String, required: true, maxlength: 1000 },
}, { timestamps: true }));
