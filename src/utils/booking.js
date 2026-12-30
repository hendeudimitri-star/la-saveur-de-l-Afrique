import { openingHours, LAST_BOOKING_MARGIN, restaurant } from '../config/restaurant.js';

const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

const toTime = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export const displayTime = (time) => time.replace(':', 'h');

/** Date et heure actuelles au restaurant, quel que soit le fuseau du visiteur. */
export function restaurantNow(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: restaurant.timeZone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(now).map((p) => [p.type, p.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

/** Créneaux réservables (toutes les 30 min) pour une date AAAA-MM-JJ. */
export function getTimeSlots(date, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  const current = restaurantNow(now);
  if (date < current.date) return [];

  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  const hours = openingHours.find((h) => h.days.includes(day));
  if (!hours) return [];

  const slots = [];
  const last = toMinutes(hours.close) - LAST_BOOKING_MARGIN;
  for (let t = toMinutes(hours.open); t <= last; t += 30) {
    if (date > current.date || t > current.minutes) slots.push(toTime(t));
  }
  return slots;
}

export const formatDate = (date) =>
  new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
