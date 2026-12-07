import 'dotenv/config';
import mongoose from 'mongoose';
import { Profile, SiteSettings, contentModels } from '../models/index.js';

const apiBaseValue = process.argv[2] || process.env.PUBLIC_API_URL;
if (!apiBaseValue) {
  console.error('Usage: npm run check:media -- https://your-api-host.example/api');
  process.exitCode = 1;
} else {
  await checkAssets(apiBaseValue);
}

async function checkAssets(apiBaseValue) {
  let apiBase;
  try {
    apiBase = new URL(apiBaseValue);
    if (
      !['http:', 'https:'].includes(apiBase.protocol) ||
      apiBase.username ||
      apiBase.password ||
      apiBase.search ||
      apiBase.hash ||
      apiBase.pathname.replace(/\/+$/, '') !== '/api'
    ) {
      throw new Error('Invalid API URL.');
    }
  } catch {
    console.error('Provide a valid HTTP or HTTPS API base URL ending in /api.');
    process.exitCode = 1;
    return;
  }

  const collections = [
    ['profile', Profile, { profileImage: 'image', resumeUrl: 'document' }],
    ['settings', SiteSettings, { logo: 'image' }],
    ['projects', contentModels.projects, { coverImage: 'image', images: 'image' }],
    ['experience', contentModels.experience, { logo: 'image' }],
    ['education', contentModels.education, { logo: 'image', documentUrl: 'document' }],
    ['certifications', contentModels.certifications, { image: 'document' }],
    ['acknowledgements', contentModels.acknowledgements, { photograph: 'image' }],
    ['skills', contentModels.skills, { icon: 'image' }],
    ['services', contentModels.services, { icon: 'image' }],
  ];

  const checks = [];
  try {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured.');
    await mongoose.connect(process.env.MONGODB_URI);

    for (const [resource, Model, fields] of collections) {
      const documents = await Model.find({}, Object.keys(fields).join(' ')).lean();
      for (const document of documents) {
        for (const [field, kind] of Object.entries(fields)) {
          const values = Array.isArray(document[field]) ? document[field] : [document[field]];
          for (const value of values) {
            if (typeof value !== 'string') continue;
            let assetUrl;
            try {
              assetUrl = new URL(value);
            } catch {
              continue;
            }
            if (assetUrl.protocol !== 'https:' || assetUrl.hostname !== 'res.cloudinary.com') continue;
            checks.push({ resource, field, kind, url: value });
          }
        }
      }
    }
  } catch (error) {
    console.error(
      `Could not load Cloudinary asset records: ${error.name || 'database error'}. Verify database access.`,
    );
    process.exitCode = 1;
    await mongoose.disconnect().catch(() => {});
    return;
  }

  await mongoose.disconnect();
  if (checks.length === 0) {
    console.error('No Cloudinary assets were found in the configured database.');
    process.exitCode = 1;
    return;
  }

  const apiBaseUrl = apiBase.href.replace(/\/+$/, '');
  let nextCheck = 0;
  let failures = 0;
  const concurrency = Math.min(6, checks.length);
  const workers = Array.from({ length: concurrency }, async () => {
    while (nextCheck < checks.length) {
      const check = checks[nextCheck];
      nextCheck += 1;
      const actions = check.kind === 'document' ? ['preview', 'download'] : ['image'];
      for (const action of actions) {
        try {
          const target =
            action === 'image'
              ? check.url
              : `${apiBaseUrl}/public/files/${action}?url=${encodeURIComponent(check.url)}`;
          const response = await fetch(target, { method: 'HEAD', signal: AbortSignal.timeout(20000) });
          const disposition = response.headers.get('content-disposition') || '';
          const validDisposition =
            action === 'image' ||
            (action === 'preview' && disposition.startsWith('inline;')) ||
            (action === 'download' && disposition.startsWith('attachment;'));
          const valid = response.ok && validDisposition;
          if (!valid) failures += 1;
          console.log(
            `${valid ? 'PASS' : 'FAIL'} ${check.resource}.${check.field} ${action}: ${response.status} ${response.headers.get('content-type') || 'no content type'}`,
          );
        } catch {
          failures += 1;
          console.log(`FAIL ${check.resource}.${check.field} ${action}: request failed`);
        }
      }
    }
  });
  await Promise.all(workers);
  console.log(`Checked ${checks.length} Cloudinary assets; ${failures} delivery checks failed.`);
  if (failures > 0) process.exitCode = 1;
}
