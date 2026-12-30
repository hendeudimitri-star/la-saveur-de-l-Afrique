import { isDate } from './validation.js';

export const TIME_ZONE = 'Africa/Douala';

export const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};
export const toTime = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
export const displayTime = (time) => time.replace(':', 'h');

/** Date et heure au restaurant, quel que soit le fuseau du visiteur. */
export function restaurantNow(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

export const addDays = (date, n) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
export const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();

export const formatDate = (date, options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

export const closureFor = (booking, date) => booking.closures.find((c) => date >= c.from && date <= c.to);

export function hoursFor(booking, date) {
  const h = booking.hours[weekday(date)];
  return !h || h.closed || closureFor(booking, date) ? null : h;
}

/** Créneaux théoriques d'une date, sans tenir compte du remplissage. */
export function getTimeSlots(booking, date, now = new Date()) {
  const today = restaurantNow(now);
  if (!booking.enabled || !isDate(date) || date < today.date || date > addDays(today.date, booking.maxDays)) return [];
  const h = hoursFor(booking, date);
  if (!h) return [];
  const slots = [];
  for (let t = toMinutes(h.open); t <= toMinutes(h.close) - booking.lastMargin; t += booking.interval) {
    if (date > today.date || t > today.minutes) slots.push(toTime(t));
  }
  return slots;
}

/** Couverts présents au plus fort du repas commencé à `time`. */
export function peakGuests(reservations, time, stay) {
  const start = toMinutes(time);
  const overlapping = reservations
    .map((r) => ({ at: toMinutes(r.time), guests: r.guests }))
    .filter((r) => r.at < start + stay && r.at + stay > start);
  // Le maximum est atteint au début de l'un des repas concernés.
  return Math.max(0, ...[start, ...overlapping.map((r) => r.at).filter((t) => t > start)].map((t) =>
    overlapping.filter((r) => r.at <= t && r.at + stay > t).reduce((sum, r) => sum + r.guests, 0)));
}

export function openStatus(booking, now = new Date()) {
  const { date, minutes } = restaurantNow(now);
  const h = hoursFor(booking, date);
  if (h && minutes >= toMinutes(h.open) && minutes < toMinutes(h.close)) return { open: true, label: `Ouvert jusqu'à ${displayTime(h.close)}` };
  if (h && minutes < toMinutes(h.open)) return { open: false, label: `Ouvre à ${displayTime(h.open)}` };
  for (let i = 1; i <= 60; i += 1) {
    const next = addDays(date, i);
    const nh = hoursFor(booking, next);
    if (nh) return { open: false, label: `Fermé, ouvre ${i === 1 ? 'demain' : formatDate(next, i < 7 ? { weekday: 'long' } : { day: 'numeric', month: 'long' })} à ${displayTime(nh.open)}` };
  }
  return { open: false, label: 'Fermé' };
}
