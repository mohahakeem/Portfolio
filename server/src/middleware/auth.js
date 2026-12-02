import jwt from 'jsonwebtoken';
import { Admin } from '../models/index.js';

export async function requireAuth(req, res, next) {
  const token = req.cookies?.portfolio_session;
  if (!token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(payload.sub).select('_id name email');
    if (!admin) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    req.admin = admin;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
    }
    return next(error);
  }
}
