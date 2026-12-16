import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', true);

const PORT = 3000;
const HOST = '0.0.0.0';

function getBaseUrl(req) {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto']?.split(',')[0]?.trim() || req.protocol || 'https';
  const host = req.headers['x-forwarded-host']?.split(',')[0]?.trim() || req.get('host');
  return host ? `${proto}://${host}` : 'https://rehaf.me';
}

function sendWithOrigin(fileName, contentType, req, res) {
  const filePath = path.join(__dirname, fileName);
  const raw = fs.readFileSync(filePath, 'utf8');
  const origin = getBaseUrl(req);
  const rendered = raw.replaceAll('https://rehaf.me', origin);
  res.type(contentType).send(rendered);
}

// SEO & AI crawler endpoints
app.get('/robots.txt', (req, res) => {
  sendWithOrigin('robots.txt', 'text/plain; charset=utf-8', req, res);
});

app.get('/llms.txt', (_req, res) => {
  res.sendFile(path.join(__dirname, 'llms.txt'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
});

app.get('/sitemap.xml', (req, res) => {
  const origin = getBaseUrl(req);
  const today = new Date().toISOString().slice(0, 10);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${origin}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${origin}/setup-business</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${origin}/llms.txt</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
</urlset>`;
  res.type('application/xml; charset=utf-8').send(xml);
});

// HTML pages with dynamic canonical / OpenGraph / JSON-LD origin
app.get(['/', '/index.html'], (req, res) => {
  sendWithOrigin('index.html', 'text/html; charset=utf-8', req, res);
});

app.get(['/setup-business', '/Setup_business.html'], (req, res) => {
  sendWithOrigin('Setup_business.html', 'text/html; charset=utf-8', req, res);
});

// Existing asset aliases
app.get('/assets/Mascot.webp', (_req, res) => {
  res.sendFile(path.join(__dirname, 'assets', 'mascot.webp'));
});

app.use('/rehaf-automation/assets', express.static(path.join(__dirname, 'assets', 'ASSE')));

// Serve static files from root directory
app.use(express.static(__dirname, {
  extensions: ['html']
}));

// Fallback to index.html for unmatched GET routes
app.use((req, res, next) => {
  if (req.method !== 'GET') return next();
  sendWithOrigin('index.html', 'text/html; charset=utf-8', req, res);
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
