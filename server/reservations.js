import { randomInt } from 'node:crypto';
import { OCCUPYING } from '../shared/schema.js';
import { getTimeSlots, peakGuests } from '../shared/booking.js';
import { clean } from '../shared/validation.js';

export const RESERVATION_FIELDS = [
  { key: 'date', type: 'date', required: true },
  { key: 'time', type: 'time', required: true },
  { key: 'guests', type: 'number', min: 1, max: 1000, required: true },
  { key: 'name', required: true, max: 80 },
  { key: 'phone', type: 'tel', required: true, max: 30 },
  { key: 'email', type: 'email', max: 120 },
  { key: 'message', type: 'textarea', max: 500 },
];

const sameDay = ({ db }, date, exceptId = 0) =>
  db.prepare(`SELECT time, guests FROM reservations WHERE date = ? AND id <> ? AND status IN (${OCCUPYING.map(() => '?').join(',')})`).all(date, exceptId, ...OCCUPYING);

export const occupancy = (store, date, time, exceptId) => peakGuests(sameDay(store, date, exceptId), time, store.getDoc('booking').stay);

/** Avertit l'équipe quand la salle dépasse sa capacité. */
export function capacityWarning(store, { id, date, time, guests, status }) {
  if (!OCCUPYING.includes(status)) return undefined;
  const peak = occupancy(store, date, time, id) + guests;
  const { capacity } = store.getDoc('booking');
  return peak > capacity ? `Attention : ${peak} couverts en même temps pour ${capacity} places.` : undefined;
}

/** Créneaux d'une date, avec leur disponibilité pour `guests` personnes. */
export function availability(store, date, guests) {
  const booking = store.getDoc('booking');
  const taken = sameDay(store, date);
  return getTimeSlots(booking, date).map((time) => ({ time, free: peakGuests(taken, time, booking.stay) + guests <= booking.capacity }));
}

const newRef = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('');

// Le personnel (staff) peut dépasser la capacité et saisir une heure libre.
export function createReservation(store, body, { staff = false } = {}) {
  const booking = store.getDoc('booking');
  const { value, errors } = clean(RESERVATION_FIELDS, body);
  if (!staff && !errors.guests && value.guests > booking.maxGuests) errors.guests = `${booking.maxGuests} personnes maximum en ligne`;
  if (Object.keys(errors).length) return { errors };
  return store.tx(() => {
    if (!staff) {
      const slot = availability(store, value.date, value.guests).find((s) => s.time === value.time);
      if (!slot) return { errors: { time: "Ce créneau n'est pas proposé" } };
      if (!slot.free) return { errors: { time: "Ce créneau vient d'être complété, choisissez-en un autre" } };
    }
    const status = staff || booking.autoConfirm ? 'confirmed' : 'pending';
    const ref = newRef();
    const { lastInsertRowid } = store.db.prepare('INSERT INTO reservations (ref, date, time, guests, name, phone, email, message, status, source, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
      .run(ref, value.date, value.time, value.guests, value.name, value.phone, value.email, value.message, status, staff ? 'equipe' : 'site', new Date().toISOString());
    return { reservation: { id: Number(lastInsertRowid), ref, status, ...value } };
  });
}
