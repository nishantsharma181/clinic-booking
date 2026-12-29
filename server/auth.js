import jwt from 'jsonwebtoken';
import { User } from './models.js';

export const createToken = user =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

export async function protect(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  let id;
  try {
    id = jwt.verify(token, process.env.JWT_SECRET).id;
  } catch {
    return res.status(401).json({ message: 'Please login again.' });
  }
  req.user = await User.findById(id).select('-password');
  if (!req.user || req.user.active === false) return res.status(401).json({ message: 'Please login again.' });
  next();
}

const allow = (roles, message) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message });

export const isAdmin = user => ['admin', 'superadmin'].includes(user.role);
export const adminOnly = allow(['admin', 'superadmin'], 'Admin access only.');
export const superOnly = allow(['superadmin'], 'Super admin access only.');
export const doctorOnly = allow(['doctor'], 'Doctor access only.');
