import path from 'node:path';
import express from 'express';
import { clean, isDate } from '../shared/validation.js';
import { adminRouter } from './admin.js';
import { limiter } from './auth.js';
import { PUBLIC_PATHS, publicSite, renderPage } from './html.js';
import { availability, createReservation } from './reservations.js';

const CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
  "font-src 'self' data:", "connect-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join('; ');

const MESSAGE_FIELDS = [
  { key: 'name', required: true, max: 80 },
  { key: 'email', type: 'email', required: true, max: 120 },
  { key: 'subject', required: true, max: 120 },
  { key: 'message', type: 'textarea', required: true, max: 3000 },
];

/** `template(url)` renvoie index.html ; `vite` n'est fourni qu'en développement. */
export function createApp({ store, uploadsDir, setupCode, siteUrl, distDir, template, vite, trustProxy = false }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', trustProxy);

  app.use((_req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'DENY' });
    if (!vite) res.set('Content-Security-Policy', CSP);
    next();
  });

  const origin = (req) => siteUrl || `${req.protocol}://${req.get('host')}`;

  // --- API ---
  const api = express.Router();
  api.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    // Les écritures ne sont acceptées que depuis le site lui-même.
    const from = req.get('origin');
    if (!['GET', 'HEAD'].includes(req.method) && from) {
      let host;
      try { host = new URL(from).host; } catch { host = null; }
      if (host !== req.get('host') && from !== siteUrl) return res.status(403).json({ error: 'Origine refusée.' });
    }
    return next();
  });
  api.use(express.json({ limit: '200kb' }));
  api.use((req, _res, next) => { req.body ??= {}; next(); });

  api.get('/site', (_req, res) => res.json(publicSite(store)));
  api.get('/availability', (req, res) => {
    const date = String(req.query.date ?? '');
    const guests = Number(req.query.guests) || 1;
    if (!isDate(date)) return res.status(400).json({ error: 'Date invalide.' });
    return res.json(availability(store, date, guests));
  });
  api.post('/reservations', limiter(8, 60 * 60000), (req, res) => {
    if (req.body.website) return res.status(201).json({ ref: 'OK', status: 'pending' }); // piège à robots
    const r = createReservation(store, req.body);
    if (r.errors) return res.status(400).json({ error: 'Vérifiez votre réservation.', errors: r.errors });
    const { id: _id, ...reservation } = r.reservation;
    return res.status(201).json(reservation);
  });
  api.post('/messages', limiter(5, 60 * 60000), (req, res) => {
    if (req.body.website) return res.status(201).json({ ok: true });
    const { value: v, errors } = clean(MESSAGE_FIELDS, req.body);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Vérifiez les champs signalés.', errors });
    store.db.prepare('INSERT INTO messages (name, email, subject, message, created_at) VALUES (?,?,?,?,?)').run(v.name, v.email, v.subject, v.message, new Date().toISOString());
    return res.status(201).json({ ok: true });
  });
  api.use('/admin', adminRouter(store, { uploadsDir, setupCode }));
  api.use((_req, res) => res.status(404).json({ error: 'Introuvable.' }));
  api.use((err, _req, res, _next) => {
    const status = err.status ?? 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status === 413 ? 'Fichier trop lourd (15 Mo maximum).' : status < 500 ? 'Requête invalide.' : 'Erreur du serveur.' });
  });
  app.use('/api', api);

  // --- Fichiers et pages ---
  app.use('/uploads', express.static(uploadsDir, { maxAge: '1y', immutable: true, fallthrough: false }));
  app.get('/robots.txt', (req, res) => res.type('text').send(`User-agent: *\nDisallow: /admin\nDisallow: /api\nSitemap: ${origin(req)}/sitemap.xml\n`));
  app.get('/sitemap.xml', (req, res) => res.type('xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${PUBLIC_PATHS.map((p) => `<url><loc>${origin(req)}${p}</loc></url>`).join('')}</urlset>`));
  if (vite) app.use(vite.middlewares);
  else {
    app.use('/assets', express.static(path.join(distDir, 'assets'), { maxAge: '1y', immutable: true, fallthrough: false }));
    app.use(express.static(distDir, { index: false, maxAge: '7d' }));
  }
  app.get('/{*path}', async (req, res, next) => {
    if (path.extname(req.path)) return res.status(404).type('text').send('Introuvable');
    try {
      const { status, html } = renderPage(await template(req.originalUrl), store, req.path, origin(req));
      return res.status(status).set('Cache-Control', 'no-cache').type('html').send(html);
    } catch (e) { return next(e); }
  });
  app.use((err, _req, res, _next) => {
    const status = err.status ?? 500;
    if (status >= 500) console.error(err);
    res.status(status).type('text').send(status === 404 ? 'Introuvable' : 'Erreur');
  });
  return app;
}
