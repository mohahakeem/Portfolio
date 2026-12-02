import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import helmet from 'helmet';
import test from 'node:test';
import apiRouter from './api.js';

const nativeFetch = globalThis.fetch;
const pdf = Buffer.from('%PDF-1.7\nPreview test\n%%EOF');
const cloudinaryUrl = 'https://res.cloudinary.com/test-cloud/image/upload/v123/portfolio/resume.pdf';
const rawCloudinaryUrl = 'https://res.cloudinary.com/test-cloud/raw/upload/v123/portfolio/resume';

async function startTestServer(t, upstreamFetch) {
  const previousCloudName = process.env.CLOUDINARY_CLOUD_NAME;
  process.env.CLOUDINARY_CLOUD_NAME = 'test-cloud';
  globalThis.fetch = upstreamFetch;

  const app = express();
  app.use(helmet());
  app.use('/api', apiRouter);
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    globalThis.fetch = nativeFetch;
    if (previousCloudName === undefined) delete process.env.CLOUDINARY_CLOUD_NAME;
    else process.env.CLOUDINARY_CLOUD_NAME = previousCloudName;
  });

  const { port } = server.address();
  return `http://127.0.0.1:${port}`;
}

test('serves PDFs inline for preview and as attachments for download', async (t) => {
  let upstreamRequests = 0;
  const baseUrl = await startTestServer(t, async (url, options) => {
    upstreamRequests += 1;
    assert.equal(url.href, cloudinaryUrl);
    assert.equal(options.redirect, 'error');
    return new Response(pdf, { headers: { 'Content-Type': 'application/octet-stream' } });
  });
  const asset = `url=${encodeURIComponent(cloudinaryUrl)}`;

  const preview = await nativeFetch(`${baseUrl}/api/public/files/preview?${asset}`);
  assert.equal(preview.status, 200);
  assert.equal(preview.headers.get('content-type'), 'application/pdf');
  assert.match(preview.headers.get('content-disposition'), /^inline; filename="resume\.pdf"$/);
  assert.equal(preview.headers.get('content-security-policy'), null);
  assert.equal(preview.headers.get('x-download-options'), null);
  assert.deepEqual(Buffer.from(await preview.arrayBuffer()), pdf);

  const download = await nativeFetch(`${baseUrl}/api/public/files/download?${asset}`);
  assert.equal(download.status, 200);
  assert.equal(download.headers.get('content-type'), 'application/pdf');
  assert.match(download.headers.get('content-disposition'), /^attachment; filename="resume\.pdf"$/);
  assert.notEqual(download.headers.get('content-security-policy'), null);
  assert.notEqual(download.headers.get('x-download-options'), null);
  assert.deepEqual(Buffer.from(await download.arrayBuffer()), pdf);

  const rejected = await nativeFetch(
    `${baseUrl}/api/public/files/preview?url=${encodeURIComponent('http://127.0.0.1/private.pdf')}`,
  );
  assert.equal(rejected.status, 400);
  assert.equal(upstreamRequests, 2);
});

test('previews extensionless PDFs stored as Cloudinary raw assets', async (t) => {
  const baseUrl = await startTestServer(t, async (url) => {
    assert.equal(url.href, rawCloudinaryUrl);
    return new Response(pdf, { headers: { 'Content-Type': 'application/octet-stream' } });
  });
  const asset = `url=${encodeURIComponent(rawCloudinaryUrl)}`;

  const preview = await nativeFetch(`${baseUrl}/api/public/files/preview?${asset}`);
  assert.equal(preview.status, 200);
  assert.equal(preview.headers.get('content-type'), 'application/pdf');
  assert.match(preview.headers.get('content-disposition'), /^inline; filename="resume\.pdf"$/);
  assert.deepEqual(Buffer.from(await preview.arrayBuffer()), pdf);
});
