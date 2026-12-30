import test from 'node:test';
import assert from 'node:assert/strict';
import { getTimeSlots, restaurantNow, formatDate } from './booking.js';
import { isEmail, isPhone } from './validation.js';
import { whatsappUrl, reservationMessage, contactMessage } from './whatsapp.js';

const now = new Date('2026-12-30T09:00:00Z'); // mercredi 10h00 à Yaoundé

test('créneaux conformes aux horaires de chaque jour', () => {
  const bounds = (d) => { const s = getTimeSlots(d, now); return [s[0], s.at(-1)]; };
  assert.deepEqual(bounds('2026-12-31'), ['11:30', '21:30']); // jeudi
  assert.deepEqual(bounds('2027-01-02'), ['11:30', '22:30']); // samedi
  assert.deepEqual(bounds('2027-01-03'), ['12:00', '20:00']); // dimanche
});

test("heures passées exclues aujourd'hui, dates passées ou invalides refusées", () => {
  assert.equal(getTimeSlots('2026-12-30', new Date('2026-12-30T17:00:00Z'))[0], '18:30');
  assert.deepEqual(getTimeSlots('2026-12-30', new Date('2026-12-30T21:00:00Z')), []);
  assert.deepEqual(getTimeSlots('2026-12-29', now), []);
  assert.deepEqual(getTimeSlots('', now), []);
});

test('la date suit le fuseau du restaurant', () => {
  assert.deepEqual(restaurantNow(new Date('2026-12-30T23:30:00Z')), { date: '2026-12-31', minutes: 30 });
});

test('téléphone et email', () => {
  assert.ok(isPhone('+237 612 345 678'));
  assert.ok(!isPhone('abc'));
  assert.ok(!isPhone('123'));
  assert.ok(isEmail('a@b.cm'));
  assert.ok(!isEmail('a@b'));
});

test('lien WhatsApp', () => {
  assert.equal(whatsappUrl('a & b\né', '+237 612-345-678'), 'https://wa.me/237612345678?text=a%20%26%20b%0A%C3%A9');
  assert.equal(whatsappUrl('x', ''), null);
});

test('messages préremplis', () => {
  const form = { name: ' Awa ', phone: '612345678', email: '', date: '2027-01-03', time: '12:30', guests: '4', message: '' };
  const text = reservationMessage(form);
  assert.match(text, /Nom : Awa\n/);
  assert.ok(text.includes(`Date : ${formatDate('2027-01-03')}`) && text.includes('dimanche 3 janvier 2027'));
  assert.match(text, /Heure : 12h30\nPersonnes : 4$/);
  assert.doesNotMatch(text, /Email|Message|false|undefined/);
  assert.match(contactMessage({ name: 'Awa', email: 'a@b.cm', subject: 'Fête', message: 'Salut' }), /Sujet : Fête\nSalut\n\nAwa \(a@b\.cm\)$/);
});
