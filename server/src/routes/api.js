import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { Admin, Message, Profile, SiteSettings, contentModels, publicContentResources } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const asyncHandler = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many sign-in attempts. Please try again later.' },
});
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many messages were submitted. Please try again later.' },
});
const MAX_FILE_SIZE = 8 * 1024 * 1024;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter(_req, file, callback) {
    const accepted = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf'];
    if (!accepted.includes(file.mimetype)) {
      const error = new Error('Choose a JPEG, PNG, WebP, SVG, or PDF file.');
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});

function sessionCookieOptions() {
  const sameSite = (
    process.env.SESSION_COOKIE_SAME_SITE || (process.env.NODE_ENV === 'production' ? 'none' : 'lax')
  )
    .trim()
    .toLowerCase();
  return {
    httpOnly: true,
    sameSite,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  };
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function getFileMimeType(buffer) {
  if (buffer.toString('ascii', 0, 5) === '%PDF-') return 'application/pdf';
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (/^\uFEFF?\s*(?:<\?xml[\s\S]*?\?>\s*)?<svg\b/i.test(buffer.toString('utf8', 0, 1024))) {
    return 'image/svg+xml';
  }
  return null;
}

function validFileSignature(file) {
  return getFileMimeType(file.buffer) === file.mimetype;
}

function getCloudinaryFileUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return null;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  if (!cloudName) return null;

  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (
    url.protocol !== 'https:' ||
    url.hostname !== 'res.cloudinary.com' ||
    url.port ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    return null;
  }

  let segments;
  try {
    segments = url.pathname
      .split('/')
      .filter(Boolean)
      .map((segment) => decodeURIComponent(segment));
  } catch {
    return null;
  }
  if (
    segments.some(
      (segment) =>
        /[\\/]/.test(segment) ||
        [...segment].some((character) => character.charCodeAt(0) <= 0x1f) ||
        segment === '.' ||
        segment === '..',
    )
  ) {
    return null;
  }
  if (segments[0] !== cloudName || !['image', 'raw'].includes(segments[1]) || segments[2] !== 'upload') {
    return null;
  }

  const assetSegments = segments.slice(3);
  if (/^v\d+$/.test(assetSegments[0] || '')) assetSegments.shift();
  if (assetSegments[0] !== 'portfolio' || assetSegments.length < 2) return null;
  return url;
}

async function readLimitedFile(response) {
  if (!response.body) return { error: 'empty' };
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > MAX_FILE_SIZE) return { error: 'too-large' };
    chunks.push(Buffer.from(chunk));
  }
  return { buffer: Buffer.concat(chunks, size) };
}

function getDownloadFilename(url, mimeType) {
  const extension = {
    'application/pdf': '.pdf',
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/svg+xml': '.svg',
  }[mimeType];
  const rawName = url.pathname.split('/').pop() || 'portfolio-document';
  let decodedName;
  try {
    decodedName = decodeURIComponent(rawName);
  } catch {
    decodedName = rawName;
  }
  const safeName = decodedName
    .replace(/\.[A-Za-z0-9]{1,8}$/, '')
    .replace(/[^A-Za-z0-9._-]/g, '_')
    .replace(/^\.+/, '')
    .slice(0, 100);
  return `${safeName || 'portfolio-document'}${extension}`;
}

router.post('/auth/login', loginLimiter, asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Enter your email and password.' });
  }
  const admin = await Admin.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    return res.status(401).json({ message: 'The email or password is incorrect.' });
  }
  const token = jwt.sign({ sub: admin.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
  res.cookie('portfolio_session', token, sessionCookieOptions());
  return res.json({ admin: { id: admin.id, name: admin.name, email: admin.email } });
}));

router.get('/auth/me', requireAuth, (req, res) => {
  res.json({ admin: { id: req.admin.id, name: req.admin.name, email: req.admin.email } });
});

router.post('/auth/logout', (_req, res) => {
  res.clearCookie('portfolio_session', { ...sessionCookieOptions(), maxAge: undefined });
  res.json({ message: 'Signed out.' });
});

router.get('/public/portfolio', asyncHandler(async (_req, res) => {
  const [profile, settings, ...collections] = await Promise.all([
    Profile.findOne().lean(),
    SiteSettings.findOne().lean(),
    ...publicContentResources.map((resource) =>
      contentModels[resource].find({ published: true }).sort({ order: 1, createdAt: -1 }).lean(),
    ),
  ]);
  const data = Object.fromEntries(publicContentResources.map((resource, index) => [resource, collections[index]]));
  res.json({ profile: profile || {}, settings: settings || {}, ...data });
}));

router.get('/public/files/:action', asyncHandler(async (req, res, next) => {
  const { action } = req.params;
  if (!['preview', 'download'].includes(action)) return next();

  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    return res.status(503).type('text/plain').send('Document delivery is not configured.');
  }
  const fileUrl = getCloudinaryFileUrl(req.query.url);
  if (!fileUrl) {
    return res.status(400).type('text/plain').send('This is not a valid portfolio upload.');
  }

  let upstream;
  try {
    upstream = await fetch(fileUrl, { redirect: 'error', signal: AbortSignal.timeout(15000) });
  } catch (error) {
    console.error('Could not retrieve portfolio file from Cloudinary:', error.message);
    return res.status(502).type('text/plain').send('The document could not be loaded. Please try again later.');
  }
  if (upstream.status === 404) {
    return res.status(404).type('text/plain').send('This document could not be found.');
  }
  if (!upstream.ok) {
    console.error(`Cloudinary returned HTTP ${upstream.status} for a portfolio file.`);
    return res
      .status(502)
      .type('text/plain')
      .send('The document is unavailable. Check that PDF delivery is enabled in Cloudinary.');
  }

  const contentLength = Number(upstream.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_FILE_SIZE) {
    return res.status(413).type('text/plain').send('This document is larger than the 8 MB limit.');
  }
  let fileResult;
  try {
    fileResult = await readLimitedFile(upstream);
  } catch (error) {
    console.error('Could not read portfolio file from Cloudinary:', error.message);
    return res.status(502).type('text/plain').send('The document could not be loaded. Please try again later.');
  }
  if (fileResult.error === 'empty') {
    return res.status(502).type('text/plain').send('The document is empty or could not be loaded.');
  }
  if (fileResult.error === 'too-large') {
    return res.status(413).type('text/plain').send('This document is larger than the 8 MB limit.');
  }

  const mimeType = getFileMimeType(fileResult.buffer);
  if (!mimeType) {
    return res.status(415).type('text/plain').send('This file type cannot be previewed or downloaded.');
  }
  res.set({
    'Content-Type': mimeType,
    'Content-Disposition': `${action === 'download' ? 'attachment' : 'inline'}; filename="${getDownloadFilename(fileUrl, mimeType)}"`,
    'Content-Length': fileResult.buffer.length,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'private, max-age=300',
  });
  if (mimeType === 'application/pdf' && action === 'preview') {
    res.removeHeader('Content-Security-Policy');
    res.removeHeader('X-Download-Options');
  }
  if (mimeType === 'image/svg+xml') res.set('Content-Security-Policy', 'sandbox');
  return res.send(fileResult.buffer);
}));

router.post('/contact', contactLimiter, asyncHandler(async (req, res) => {
  const { name, email, subject = '', message } = req.body ?? {};
  if (
    typeof name !== 'string' ||
    !name.trim() ||
    name.trim().length > 120 ||
    typeof email !== 'string' ||
    !validEmail(email) ||
    email.length > 254 ||
    typeof subject !== 'string' ||
    subject.length > 180 ||
    typeof message !== 'string' ||
    !message.trim() ||
    message.trim().length > 5000
  ) {
    return res.status(400).json({ message: 'Please provide a valid name, email, and message.' });
  }
  await Message.create({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() });
  return res.status(201).json({ message: 'Your message has been sent.' });
}));

router.use('/admin', requireAuth);

router.get('/admin/dashboard', asyncHandler(async (_req, res) => {
  const [projects, skills, services, certifications, acknowledgements, messages, unreadMessages, recent] =
    await Promise.all([
      contentModels.projects.countDocuments(),
      contentModels.skills.countDocuments(),
      contentModels.services.countDocuments(),
      contentModels.certifications.countDocuments(),
      contentModels.acknowledgements.countDocuments(),
      Message.countDocuments(),
      Message.countDocuments({ read: false }),
      Promise.all([
        ...Object.entries(contentModels).map(async ([resource, Model]) => ({
          resource,
          items: await Model.find().sort({ updatedAt: -1 }).limit(2).select('title name updatedAt').lean(),
        })),
        Profile.findOne()
          .sort({ updatedAt: -1 })
          .select('name headline updatedAt')
          .lean()
          .then((item) => ({
            resource: 'profile',
            items: item ? [item] : [],
          })),
        SiteSettings.findOne()
          .sort({ updatedAt: -1 })
          .select('websiteTitle seoTitle updatedAt')
          .lean()
          .then((item) => ({
            resource: 'settings',
            items: item ? [item] : [],
          })),
      ]),
    ]);
  const recentlyUpdated = recent
    .flatMap(({ resource, items }) => items.map((item) => ({ ...item, resource })))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 8);
  res.json({
    counts: { projects, skills, services, certifications, acknowledgements, messages, unreadMessages },
    recentlyUpdated,
  });
}));

router.get('/admin/profile', asyncHandler(async (_req, res) => {
  const profile = await Profile.findOne().lean();
  res.json(profile || {});
}));

router.put('/admin/profile', asyncHandler(async (req, res) => {
  const profile = await Profile.findOneAndUpdate(
    {},
    { $set: req.body },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  res.json(profile);
}));

router.get('/admin/settings', asyncHandler(async (_req, res) => {
  const settings = await SiteSettings.findOne().lean();
  res.json(settings || {});
}));

router.put('/admin/settings', asyncHandler(async (req, res) => {
  const settings = await SiteSettings.findOneAndUpdate(
    {},
    { $set: req.body },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  res.json(settings);
}));

router.get('/admin/messages', asyncHandler(async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
  const literalSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const filter = literalSearch
    ? {
        $or: [
          { name: { $regex: literalSearch, $options: 'i' } },
          { email: { $regex: literalSearch, $options: 'i' } },
          { subject: { $regex: literalSearch, $options: 'i' } },
          { message: { $regex: literalSearch, $options: 'i' } },
        ],
      }
    : {};
  res.json(await Message.find(filter).sort({ createdAt: -1 }).lean());
}));

router.patch('/admin/messages/:id', asyncHandler(async (req, res) => {
  if (typeof req.body?.read !== 'boolean') {
    return res.status(400).json({ message: 'A read status is required.' });
  }
  const message = await Message.findByIdAndUpdate(
    req.params.id,
    { read: req.body.read },
    { new: true, runValidators: true },
  );
  if (!message) return res.status(404).json({ message: 'Message not found.' });
  return res.json(message);
}));

router.delete('/admin/messages/:id', asyncHandler(async (req, res) => {
  const message = await Message.findByIdAndDelete(req.params.id);
  if (!message) return res.status(404).json({ message: 'Message not found.' });
  return res.json({ message: 'Message deleted.' });
}));

router.get('/admin/uploads/configured', (_req, res) => {
  res.json({
    configured: Boolean(
      process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET,
    ),
  });
});

router.post('/admin/uploads', upload.single('file'), asyncHandler(async (req, res) => {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return res.status(503).json({ message: 'Media uploads are unavailable until Cloudinary is configured.' });
  }
  if (!req.file) return res.status(400).json({ message: 'Choose a file to upload.' });
  if (!validFileSignature(req.file)) {
    return res.status(400).json({ message: 'The file contents do not match a supported file type.' });
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'portfolio', resource_type: 'image', use_filename: true, unique_filename: true },
      (error, uploaded) => (error ? reject(error) : resolve(uploaded)),
    );
    stream.end(req.file.buffer);
  });
  return res.status(201).json({ url: result.secure_url });
}));

router.get('/admin/:resource', asyncHandler(async (req, res, next) => {
  const Model = contentModels[req.params.resource];
  if (!Model) return next();
  res.json(await Model.find().sort({ order: 1, createdAt: -1 }).lean());
}));

router.post('/admin/:resource', asyncHandler(async (req, res, next) => {
  const Model = contentModels[req.params.resource];
  if (!Model) return next();
  res.status(201).json(await Model.create(req.body));
}));

router.put('/admin/:resource/:id', asyncHandler(async (req, res, next) => {
  const Model = contentModels[req.params.resource];
  if (!Model) return next();
  const item = await Model.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ message: 'Content not found.' });
  return res.json(item);
}));

router.delete('/admin/:resource/:id', asyncHandler(async (req, res, next) => {
  const Model = contentModels[req.params.resource];
  if (!Model) return next();
  const item = await Model.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: 'Content not found.' });
  return res.json({ message: 'Content deleted.' });
}));

export default router;
