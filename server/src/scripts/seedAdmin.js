import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/index.js';

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = 'Administrator' } = process.env;
if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
  throw new Error('Set MONGODB_URI, ADMIN_EMAIL, and ADMIN_PASSWORD (at least 12 characters) before seeding.');
}

try {
  await mongoose.connect(MONGODB_URI);
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await Admin.findOneAndUpdate(
    { email: ADMIN_EMAIL.toLowerCase().trim() },
    { name: ADMIN_NAME, email: ADMIN_EMAIL.toLowerCase().trim(), passwordHash },
    { upsert: true, new: true, runValidators: true },
  );
  console.log(`Administrator account ready for ${ADMIN_EMAIL.toLowerCase().trim()}.`);
} catch (error) {
  console.error('Could not create the administrator account:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
