import mongoose from 'mongoose';

const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^\S+@\S+\.\S+$/ },
  password: { type: String, required: true },
  role: { type: String, enum: ['patient', 'doctor', 'admin', 'superadmin'], default: 'patient' },
  // signup route inhe zaroori karta hai; purane accounts me khali ho sakte hain
  phone: String,
  pincode: String,
  dob: String,
  doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor' },
  active: { type: Boolean, default: true },
  lastLogin: Date,
  family: [{ name: String, relation: String, age: Number }],
  plan: { name: String, until: String }, // medicine membership
}, { timestamps: true }));

export const Service = model('Service', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  description: { type: String, trim: true, maxlength: 200, default: '' },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, enum: ['consult', 'package'], default: 'consult' },
  includes: [String], // health package me kya kya hai
}, { timestamps: true }));

export const Doctor = model('Doctor', new Schema({
  name: { type: String, required: true, maxlength: 60 },
  specialty: { type: String, required: true, maxlength: 60 },
  experience: { type: Number, min: 0, default: 0 },
  fee: { type: Number, required: true, min: 0 },
  timing: { type: String, maxlength: 60, default: '10 AM - 6 PM' },
  phone: { type: String, maxlength: 20, default: '' },
  about: { type: String, maxlength: 300, default: '' },
  photo: { type: String, maxlength: 300, default: '' },
  leaves: [String], // chhutti ki tareekh YYYY-MM-DD
  offDays: [Number], // har hafte ki chhutti: 0 = Sunday
}));

const appointmentSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  // family member ke liye booking ho to uska naam; khali matlab khud
  patientName: String,
  patientRelation: String,
  patientAge: Number,
  serviceName: { type: String, required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor' },
  doctorName: String,
  price: { type: Number, required: true },
  date: { type: String, required: true },
  slot: { type: String, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
  payment: { type: String, enum: ['clinic', 'demo'], default: 'clinic' },
  prescription: { diagnosis: { type: String, maxlength: 300 }, medicines: { type: String, maxlength: 1000 }, advice: { type: String, maxlength: 500 }, date: String },
  rating: { stars: { type: Number, min: 1, max: 5 }, comment: { type: String, maxlength: 200 } },
}, { timestamps: true });

// Ek doctor: active booking me ek date + slot sirf ek baar (cancelled ko chhod kar)
appointmentSchema.index(
  { doctorId: 1, date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ['pending', 'confirmed', 'completed'] } } },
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
  discount: { type: Number, default: 0 },
  address: { type: String, maxlength: 300 },
  phone: String,
  location: { lat: Number, lng: Number },
  payment: { type: String, enum: ['cod', 'demo'], default: 'cod' },
  status: { type: String, enum: ['placed', 'packed', 'delivered', 'cancelled'], default: 'placed' },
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

// Kisne kab login kiya (90 din baad apne aap delete)
const logSchema = new Schema({ email: String, role: String, ok: Boolean, at: { type: Date, default: Date.now, expires: 90 * 86400 } });
export const LoginLog = model('LoginLog', logSchema);

// Website ki details jo super admin panel se badalta hai (sirf ek document)
export const Setting = model('Setting', new Schema({
  key: { type: String, unique: true, default: 'site' },
  phone: { type: String, maxlength: 20 },
  email: { type: String, maxlength: 120 },
  address: { type: String, maxlength: 200 },
  hours: { type: String, maxlength: 60 },
  notice: { type: String, maxlength: 200 },
  ...Object.fromEntries(['regNo', 'gstNo', 'empanel', 'facebook', 'instagram', 'youtube', 'certName', 'certQual', 'certRegNo', 'certValidTill']
    .map(key => [key, { type: String, maxlength: 200 }])),
}));

export const Callback = model('Callback', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  phone: { type: String, required: true, match: /^\d{10}$/ },
  topic: { type: String, maxlength: 100, default: '' },
  done: { type: Boolean, default: false },
}, { timestamps: true }));

// Patient ki upload ki hui prescription photo
export const RxUpload = model('RxUpload', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  image: { type: String, required: true },
  note: { type: String, maxlength: 200, default: '' },
  reply: { type: String, maxlength: 200, default: '' },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
}, { timestamps: true }));

export const Article = model('Article', new Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  body: { type: String, required: true, maxlength: 3000 },
}, { timestamps: true }));
