import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { createApp } from './app.js';
import { openDb } from './db.js';
import { addDays, getTimeSlots, openStatus, peakGuests, restaurantNow } from '../shared/booking.js';

const dir = mkdtempSync(path.join(os.tmpdir(), 'saveur-'));
const store = openDb(':memory:');
let server; let base; let cookie = '';

const call = async (url, { method = 'GET', body, headers = {}, raw } = {}) => {
  const res = await fetch(base + url, { method, body: raw ?? (body && JSON.stringify(body)), headers: { ...(body ? { 'content-type': 'application/json' } : {}), cookie, ...headers } });
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data, res };
};
const nextDay = (dow) => { let d = addDays(restaurantNow().date, 1); while (new Date(`${d}T00:00:00Z`).getUTCDay() !== dow) d = addDays(d, 1); return d; };
const guest = (o) => ({ date: nextDay(4), time: '12:00', guests: 2, name: 'Awa', phone: '+237 612 345 678', email: '', message: '', ...o });

before(async () => {
  const app = createApp({ store, uploadsDir: dir, setupCode: 'ABCD1234', distDir: dir, template: () => '<html><head><!--head--></head></html>' });
  await new Promise((ok) => { server = app.listen(0, '127.0.0.1', ok); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.close(); server.closeAllConnections(); store.db.close(); rmSync(dir, { recursive: true, force: true }); });

test('créneaux, fermetures et état ouvert', () => {
  const b = store.getDoc('booking');
  const now = new Date('2026-12-30T17:00:00Z'); // mercredi 18h00 à Yaoundé
  assert.equal(getTimeSlots(b, '2026-12-30', now)[0], '18:30');
  assert.deepEqual([getTimeSlots(b, '2027-01-03', now)[0], getTimeSlots(b, '2027-01-03', now).at(-1)], ['12:00', '20:00']);
  assert.deepEqual(getTimeSlots(b, '2026-12-29', now), []);
  assert.deepEqual(getTimeSlots({ ...b, closures: [{ from: '2027-01-01', to: '2027-01-04', label: '' }] }, '2027-01-03', now), []);
  assert.equal(openStatus(b, now).label, "Ouvert jusqu'à 22h30");
  assert.equal(openStatus(b, new Date('2026-12-30T22:00:00Z')).label, 'Fermé, ouvre demain à 11h30');
  assert.deepEqual(restaurantNow(new Date('2026-12-30T23:30:00Z')), { date: '2026-12-31', minutes: 30 });
});

test('remplissage : seuls les repas simultanés comptent', () => {
  const r = [{ time: '12:00', guests: 10 }, { time: '14:00', guests: 20 }];
  assert.equal(peakGuests(r, '13:00', 120), 20);
  assert.equal(peakGuests(r, '16:00', 120), 0);
  assert.equal(peakGuests([...r, { time: '13:30', guests: 5 }], '13:00', 120), 25);
});

test('back-office fermé sans connexion', async () => {
  for (const [m, u] of [['GET', 'overview'], ['GET', 'reservations'], ['GET', 'messages'], ['PUT', 'docs/settings'], ['POST', 'items/dishes'], ['DELETE', 'items/dishes/1'], ['POST', 'upload'], ['GET', 'users']]) {
    assert.equal((await call(`/api/admin/${u}`, { method: m })).status, 401, `${m} ${u}`);
  }
});

test('premier compte, connexion, origine étrangère refusée', async () => {
  const account = { name: 'Chef', email: 'chef@test.cm', password: 'motdepasse-solide' };
  assert.equal((await call('/api/admin/setup', { method: 'POST', body: { ...account, code: 'FAUX' } })).status, 400);
  assert.equal((await call('/api/admin/setup', { method: 'POST', body: { ...account, code: 'ABCD1234' } })).status, 201);
  assert.equal((await call('/api/admin/setup', { method: 'POST', body: { ...account, code: 'ABCD1234' } })).status, 403);
  assert.equal((await call('/api/admin/login', { method: 'POST', body: { ...account, password: 'non' } })).status, 401);
  const r = await call('/api/admin/login', { method: 'POST', body: account });
  const set = r.res.headers.get('set-cookie');
  assert.match(set, /HttpOnly/); assert.match(set, /SameSite=Strict/);
  cookie = set.split(';')[0];
  assert.equal((await call('/api/admin/overview')).status, 200);
  assert.equal((await call('/api/admin/logout', { method: 'POST', headers: { origin: 'https://pirate.example' } })).status, 403);
});

test('réservation : validation, capacité, traitement', async () => {
  const bad = await call('/api/reservations', { method: 'POST', body: guest({ phone: 'abc', email: 'a@b', guests: 99 }) });
  assert.deepEqual(Object.keys(bad.data.errors).sort(), ['email', 'guests', 'phone']);
  assert.ok((await call('/api/reservations', { method: 'POST', body: guest({ date: nextDay(0), time: '22:30' }) })).data.errors.time);
  const ok = await call('/api/reservations', { method: 'POST', body: guest() });
  assert.equal(ok.status, 201); assert.equal(ok.data.status, 'pending'); assert.equal(ok.data.id, undefined);
  assert.equal((await call('/api/admin/reservations', { method: 'POST', body: guest({ guests: 38 }) })).status, 201);
  assert.match((await call('/api/reservations', { method: 'POST', body: guest({ guests: 1 }) })).data.errors.time, /complété/);
  const extra = await call('/api/admin/reservations', { method: 'POST', body: guest({ guests: 5 }) });
  assert.match(extra.data.warning, /45 couverts/);
  await call(`/api/admin/reservations/${extra.data.id}`, { method: 'DELETE' });
  const slots = (await call(`/api/availability?date=${nextDay(4)}&guests=1`)).data;
  assert.equal(slots.find((s) => s.time === '12:00').free, false);
  assert.equal(slots.find((s) => s.time === '14:00').free, true);
  const [first] = (await call(`/api/admin/reservations?q=${ok.data.ref}`)).data;
  assert.equal((await call(`/api/admin/reservations/${first.id}`, { method: 'PATCH', body: { status: 'cancelled' } })).data.status, 'cancelled');
  assert.equal((await call('/api/reservations', { method: 'POST', body: guest() })).status, 201);
});

test('messages de contact', async () => {
  assert.equal((await call('/api/messages', { method: 'POST', body: { name: ' ', email: 'x', subject: '', message: '' } })).status, 400);
  assert.equal((await call('/api/messages', { method: 'POST', body: { name: 'Awa', email: 'a@b.cm', subject: 'Fête', message: 'Bonjour' } })).status, 201);
  const [m] = (await call('/api/admin/messages')).data;
  assert.equal(m.subject, 'Fête');
  await call(`/api/admin/messages/${m.id}`, { method: 'PATCH', body: { read: true } });
  assert.equal((await call('/api/admin/overview')).data.unread, 0);
});

test('chaque collection : ajouter, modifier, ordonner, supprimer', async () => {
  const [cat] = store.items('categories');
  const samples = {
    categories: { name: 'Test' }, dishes: { name: 'Test', category: String(cat.id), price: 100, available: true, published: true },
    formulas: { name: 'Test', price: 100, published: true }, gallery: { image: '/photo/g4.webp', alt: 'Test', category: 'Plats', published: true },
    testimonials: { name: 'Test', content: 'Bien', rating: 4, published: true }, timeline: { year: '2020', title: 'Test', published: true }, values: { title: 'Test', published: true },
  };
  for (const [type, body] of Object.entries(samples)) {
    const { status, data } = await call(`/api/admin/items/${type}`, { method: 'POST', body });
    assert.equal(status, 201, type);
    assert.ok((await call('/api/site')).data[type].some((i) => i.id === data.id), `${type} publié`);
    const ids = store.items(type).map((i) => i.id).reverse();
    assert.equal((await call(`/api/admin/items/${type}/order`, { method: 'PUT', body: { ids } })).status, 200);
    assert.equal((await call('/api/site')).data[type][0].id, data.id, `${type} premier`);
    assert.equal((await call(`/api/admin/items/${type}/${data.id}`, { method: 'PUT', body: { ...body, published: false } })).status, 200);
    if (type !== 'categories') assert.ok(!(await call('/api/site')).data[type].some((i) => i.id === data.id), `${type} masqué`);
    assert.equal((await call(`/api/admin/items/${type}/${data.id}`, { method: 'DELETE' })).status, 200);
  }
  assert.equal((await call(`/api/admin/items/categories/${cat.id}`, { method: 'DELETE' })).status, 409);
  assert.equal((await call('/api/admin/items/dishes', { method: 'POST', body: { name: '', category: '9999', price: -1 } })).status, 400);
});

test('réglages : lien dangereux et horaires incohérents refusés', async () => {
  const s = store.getDoc('settings'); const b = store.getDoc('booking');
  assert.ok((await call('/api/admin/docs/settings', { method: 'PUT', body: { ...s, facebook: 'javascript:alert(1)' } })).data.errors.facebook);
  assert.equal((await call('/api/admin/docs/settings', { method: 'PUT', body: { ...s, name: '</script><b>x' } })).status, 200);
  const page = (await call('/menu')).data;
  assert.ok(!page.includes('</script><b>x')); assert.match(page, /<title>La carte/);
  await call('/api/admin/docs/settings', { method: 'PUT', body: s });
  const hours = b.hours.map((h, i) => (i === 1 ? { ...h, close: '10:00' } : h));
  assert.ok((await call('/api/admin/docs/booking', { method: 'PUT', body: { ...b, hours } })).data.errors['hours.1.close']);
  assert.equal((await call('/api/admin/docs/booking', { method: 'PUT', body: b })).status, 200);
});

test('images : conversion en WebP, faux fichiers refusés', async () => {
  const png = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#c33' } }).png().toBuffer();
  const up = (raw, type) => call('/api/admin/upload', { method: 'POST', raw, headers: { 'content-type': type } });
  const { status, data } = await up(png, 'image/png');
  assert.equal(status, 201);
  assert.ok(existsSync(path.join(dir, 'thumbs', path.basename(data.url))));
  assert.equal((await call(data.url)).res.headers.get('content-type'), 'image/webp');
  assert.equal((await up('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', 'image/svg+xml')).status, 400);
  assert.equal((await up('pas une image', 'image/png')).status, 400);
});

test('comptes et mot de passe', async () => {
  const { data } = await call('/api/admin/users', { method: 'POST', body: { name: 'B', email: 'b@test.cm', password: '1234567890' } });
  assert.equal((await call(`/api/admin/users/${data.id}`, { method: 'DELETE' })).status, 200);
  const me = (await call('/api/admin/session')).data.user;
  assert.equal((await call(`/api/admin/users/${me.id}`, { method: 'DELETE' })).status, 409);
  assert.equal((await call('/api/admin/password', { method: 'PUT', body: { current: 'faux', password: 'nouveau-mot-de-passe' } })).status, 400);
  assert.equal((await call('/api/admin/password', { method: 'PUT', body: { current: 'motdepasse-solide', password: 'nouveau-mot-de-passe' } })).status, 200);
});

test('pages, 404, robots, plan du site', async () => {
  assert.equal((await call('/')).status, 200);
  assert.equal((await call('/inconnu')).status, 404);
  assert.match((await call('/robots.txt')).data, /Disallow: \/admin/);
  assert.match((await call('/sitemap.xml')).data, /\/reservation<\/loc>/);
  assert.equal((await call('/api/rien')).status, 404);
});

test('limite de tentatives', async () => {
  let last;
  for (let i = 0; i < 12; i += 1) last = await call('/api/admin/login', { method: 'POST', body: { email: 'x@y.zz', password: 'x' } });
  assert.equal(last.status, 429);
});
