import { randomBytes } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import express, { Router } from 'express';
import sharp from 'sharp';
import { COLLECTIONS, DOCS, OCCUPYING, STATUSES, docFields } from '../shared/schema.js';
import { addDays, restaurantNow, toMinutes } from '../shared/booking.js';
import { clean, isDate, isEmail } from '../shared/validation.js';
import { DUMMY_HASH, hashPassword, limiter, sessions, verifyPassword } from './auth.js';
import { RESERVATION_FIELDS, capacityWarning, createReservation } from './reservations.js';

const invalid = (res, errors) => res.status(400).json({ error: 'Vérifiez les champs signalés.', errors });
const missing = (res) => res.status(404).json({ error: 'Élément introuvable.' });

const userErrors = ({ name, email, password }) => {
  const errors = {};
  if (typeof name !== 'string' || !name.trim() || name.length > 80) errors.name = 'Champ requis';
  if (typeof email !== 'string' || !isEmail(email)) errors.email = 'Adresse email invalide';
  if (typeof password !== 'string' || password.length < 10 || password.length > 200) errors.password = '10 caractères minimum';
  return errors;
};

export function adminRouter(store, { uploadsDir, setupCode }) {
  const { db } = store;
  const auth = sessions(store);
  const api = Router();
  const hasUsers = () => Boolean(db.prepare('SELECT 1 FROM users LIMIT 1').get());
  const addUser = async ({ name, email, password }) =>
    Number(db.prepare('INSERT INTO users (email, name, password) VALUES (?, ?, ?)').run(email.trim().toLowerCase(), name.trim(), await hashPassword(password)).lastInsertRowid);
  const loginLimit = limiter(10, 15 * 60000);

  // --- Accès public : connexion et création du premier compte ---
  api.get('/session', (req, res) => res.json({ user: auth.user(req) ?? null, needsSetup: !hasUsers() }));

  api.post('/setup', loginLimit, async (req, res) => {
    if (hasUsers()) return res.status(403).json({ error: 'Un compte existe déjà.' });
    if (String(req.body.code ?? '').trim().toUpperCase() !== setupCode) return invalid(res, { code: "Code d'installation incorrect" });
    const errors = userErrors(req.body);
    if (Object.keys(errors).length) return invalid(res, errors);
    const password = await hashPassword(req.body.password);
    if (hasUsers()) return res.status(403).json({ error: 'Un compte existe déjà.' });
    const id = Number(db.prepare('INSERT INTO users (email, name, password) VALUES (?, ?, ?)').run(req.body.email.trim().toLowerCase(), req.body.name.trim(), password).lastInsertRowid);
    auth.create(req, res, id);
    return res.status(201).json({ ok: true });
  });

  api.post('/login', loginLimit, async (req, res) => {
    const { email = '', password = '' } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).trim().toLowerCase());
    const ok = await verifyPassword(String(password).slice(0, 200), user?.password ?? DUMMY_HASH);
    if (!user || !ok) return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
    auth.create(req, res, user.id);
    return res.json({ ok: true });
  });

  api.post('/logout', (req, res) => { auth.destroy(req, res); res.json({ ok: true }); });

  // --- Tout ce qui suit exige une session ---
  api.use((req, res, next) => {
    req.user = auth.user(req);
    return req.user ? next() : res.status(401).json({ error: 'Session expirée, reconnectez-vous.' });
  });

  api.get('/overview', (_req, res) => {
    const today = restaurantNow().date;
    const marks = OCCUPYING.map(() => '?').join(',');
    const week = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(today, i);
      return { date, ...db.prepare(`SELECT COUNT(*) AS bookings, COALESCE(SUM(guests), 0) AS guests FROM reservations WHERE date = ? AND status IN (${marks})`).get(date, ...OCCUPYING) };
    });
    res.json({
      today, week,
      capacity: store.getDoc('booking').capacity,
      pending: db.prepare("SELECT COUNT(*) AS n FROM reservations WHERE status = 'pending' AND date >= ?").get(today).n,
      unread: db.prepare('SELECT COUNT(*) AS n FROM messages WHERE read = 0').get().n,
      soldOut: store.items('dishes').filter((d) => !d.available).map((d) => ({ id: d.id, name: d.name })),
      upcoming: db.prepare("SELECT * FROM reservations WHERE date >= ? AND status IN ('pending','confirmed') ORDER BY date, time LIMIT 8").all(today),
    });
  });

  // --- Documents : réglages, réservations, textes ---
  api.param('doc', (req, res, next, doc) => (Object.hasOwn(DOCS, doc) ? next() : missing(res)));
  api.get('/docs/:doc', (req, res) => res.json(store.getDoc(req.params.doc)));
  api.put('/docs/:doc', (req, res) => {
    const { value, errors } = clean(docFields(req.params.doc), req.body);
    if (req.params.doc === 'booking') {
      if (value.hours.length !== 7) errors.hours = 'Les 7 jours sont attendus';
      value.hours.forEach((h, i) => {
        if (!h.closed && !errors[`hours.${i}.open`] && !errors[`hours.${i}.close`] && toMinutes(h.close) <= toMinutes(h.open)) errors[`hours.${i}.close`] = "Doit suivre l'ouverture (23:59 au plus tard)";
      });
      value.closures.forEach((c, i) => { if (c.to < c.from) errors[`closures.${i}.to`] = 'Doit suivre la date de début'; });
    }
    if (Object.keys(errors).length) return invalid(res, errors);
    store.setDoc(req.params.doc, value);
    return res.json(value);
  });

  // --- Collections : carte, galerie, avis... ---
  api.param('type', (req, res, next, type) => (Object.hasOwn(COLLECTIONS, type) ? next() : missing(res)));
  const cleanItem = (type, body) => {
    const r = clean(COLLECTIONS[type].fields, body);
    if (type === 'dishes') {
      if (!r.errors.category && !store.items('categories').some((c) => String(c.id) === r.value.category)) r.errors.category = 'Choisissez une catégorie';
      if (r.value.priceMax !== null && r.value.priceMax <= r.value.price) r.errors.priceMax = 'Doit dépasser le prix';
    }
    return r;
  };
  api.get('/items/:type', (req, res) => res.json(store.items(req.params.type)));
  api.post('/items/:type', (req, res) => {
    const { value, errors } = cleanItem(req.params.type, req.body);
    if (Object.keys(errors).length) return invalid(res, errors);
    return res.status(201).json({ id: store.addItem(req.params.type, value), ...value });
  });
  api.put('/items/:type/order', (req, res) => {
    const ids = req.body.ids;
    const known = store.items(req.params.type).map((i) => i.id);
    if (!Array.isArray(ids) || ids.length !== known.length || new Set(ids).size !== ids.length || !known.every((id) => ids.includes(id))) {
      return res.status(409).json({ error: 'La liste a changé entre-temps. Rechargez la page.' });
    }
    store.orderItems(req.params.type, ids);
    return res.json({ ok: true });
  });
  api.put('/items/:type/:id', (req, res) => {
    const { value, errors } = cleanItem(req.params.type, req.body);
    if (Object.keys(errors).length) return invalid(res, errors);
    return store.setItem(req.params.type, Number(req.params.id), value) ? res.json({ id: Number(req.params.id), ...value }) : missing(res);
  });
  api.delete('/items/:type/:id', (req, res) => {
    const { type, id } = req.params;
    if (type === 'categories' && store.items('dishes').some((d) => d.category === id)) {
      return res.status(409).json({ error: "Cette catégorie contient encore des plats. Déplacez-les ou supprimez-les d'abord." });
    }
    return store.removeItem(type, Number(id)) ? res.json({ ok: true }) : missing(res);
  });

  // --- Réservations ---
  api.get('/reservations', (req, res) => {
    const { from = '', to = '', status = '', q = '' } = req.query;
    const where = []; const args = [];
    if (isDate(String(from))) { where.push('date >= ?'); args.push(from); }
    if (isDate(String(to))) { where.push('date <= ?'); args.push(to); }
    if (Object.hasOwn(STATUSES, String(status))) { where.push('status = ?'); args.push(status); }
    if (q) {
      const like = `%${String(q).slice(0, 80).replace(/[\\%_]/g, '\\$&')}%`;
      where.push("(name LIKE ? ESCAPE '\\' OR phone LIKE ? ESCAPE '\\' OR ref LIKE ? ESCAPE '\\')"); args.push(like, like, like);
    }
    res.json(db.prepare(`SELECT * FROM reservations ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY date, time, id LIMIT 1000`).all(...args));
  });
  api.post('/reservations', (req, res) => {
    const r = createReservation(store, req.body, { staff: true });
    return r.errors ? invalid(res, r.errors) : res.status(201).json({ ...r.reservation, warning: capacityWarning(store, r.reservation) });
  });
  api.patch('/reservations/:id', (req, res) => {
    const current = db.prepare('SELECT * FROM reservations WHERE id = ?').get(Number(req.params.id));
    if (!current) return missing(res);
    const { value, errors } = clean([...RESERVATION_FIELDS, { key: 'note', type: 'textarea', max: 500 }], { ...current, ...req.body });
    const status = req.body.status ?? current.status;
    if (!Object.hasOwn(STATUSES, status)) errors.status = 'Statut inconnu';
    if (Object.keys(errors).length) return invalid(res, errors);
    db.prepare('UPDATE reservations SET date=?, time=?, guests=?, name=?, phone=?, email=?, message=?, note=?, status=? WHERE id=?')
      .run(value.date, value.time, value.guests, value.name, value.phone, value.email, value.message, value.note, status, current.id);
    const updated = { ...current, ...value, status };
    return res.json({ ...updated, warning: capacityWarning(store, updated) });
  });
  api.delete('/reservations/:id', (req, res) => (db.prepare('DELETE FROM reservations WHERE id = ?').run(Number(req.params.id)).changes ? res.json({ ok: true }) : missing(res)));

  // --- Messages ---
  api.get('/messages', (_req, res) => res.json(db.prepare('SELECT * FROM messages ORDER BY id DESC LIMIT 500').all()));
  api.patch('/messages/:id', (req, res) => (db.prepare('UPDATE messages SET read = ? WHERE id = ?').run(req.body.read ? 1 : 0, Number(req.params.id)).changes ? res.json({ ok: true }) : missing(res)));
  api.delete('/messages/:id', (req, res) => (db.prepare('DELETE FROM messages WHERE id = ?').run(Number(req.params.id)).changes ? res.json({ ok: true }) : missing(res)));

  // --- Images : toujours réencodées en WebP, jamais servies telles quelles ---
  api.post('/upload', express.raw({ type: 'image/*', limit: '15mb' }), async (req, res) => {
    if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'Choisissez une image.' });
    const file = `${Date.now().toString(36)}-${randomBytes(4).toString('hex')}.webp`;
    try {
      const { format } = await sharp(req.body).metadata();
      if (!['jpeg', 'png', 'webp', 'avif', 'heif', 'gif'].includes(format)) throw new Error('format');
      await mkdir(path.join(uploadsDir, 'thumbs'), { recursive: true });
      const save = (width, quality, to) => sharp(req.body).rotate().resize({ width, height: width, fit: 'inside', withoutEnlargement: true }).webp({ quality }).toFile(path.join(uploadsDir, to));
      await save(1600, 80, file);
      await save(640, 75, `thumbs/${file}`);
    } catch {
      return res.status(400).json({ error: 'Image illisible. Utilisez un fichier JPG, PNG ou WebP.' });
    }
    return res.status(201).json({ url: `/uploads/${file}` });
  });

  // --- Comptes ---
  api.get('/users', (_req, res) => res.json(db.prepare('SELECT id, email, name FROM users ORDER BY id').all()));
  api.post('/users', async (req, res) => {
    const errors = userErrors(req.body);
    if (!errors.email && db.prepare('SELECT 1 FROM users WHERE email = ?').get(req.body.email.trim().toLowerCase())) errors.email = 'Déjà utilisée';
    if (Object.keys(errors).length) return invalid(res, errors);
    return res.status(201).json({ id: await addUser(req.body) });
  });
  api.delete('/users/:id', (req, res) => {
    if (Number(req.params.id) === req.user.id) return res.status(409).json({ error: 'Vous ne pouvez pas supprimer votre propre compte.' });
    return db.prepare('DELETE FROM users WHERE id = ?').run(Number(req.params.id)).changes ? res.json({ ok: true }) : missing(res);
  });
  api.put('/password', loginLimit, async (req, res) => {
    const { current = '', password = '' } = req.body;
    const { password: stored } = db.prepare('SELECT password FROM users WHERE id = ?').get(req.user.id);
    if (!(await verifyPassword(String(current).slice(0, 200), stored))) return invalid(res, { current: 'Mot de passe actuel incorrect' });
    if (typeof password !== 'string' || password.length < 10 || password.length > 200) return invalid(res, { password: '10 caractères minimum' });
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(await hashPassword(password), req.user.id);
    auth.destroyOthers(req, req.user.id);
    return res.json({ ok: true });
  });

  api.use((_req, res) => missing(res));
  return api;
}
