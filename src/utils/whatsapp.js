import { restaurant } from '../config/restaurant.js';
import { formatDate, displayTime } from './booking.js';

/** Lien WhatsApp avec message prérempli, ou null si aucun numéro n'est configuré. */
export function whatsappUrl(text = '', number = restaurant.whatsapp) {
  const digits = number.replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export const reservationMessage = (form) =>
  [
    `Bonjour ${restaurant.name}, je souhaite réserver une table.`,
    '',
    `Nom : ${form.name.trim()}`,
    `Téléphone : ${form.phone.trim()}`,
    ...(form.email.trim() ? [`Email : ${form.email.trim()}`] : []),
    `Date : ${formatDate(form.date)}`,
    `Heure : ${displayTime(form.time)}`,
    `Personnes : ${form.guests}`,
    ...(form.message.trim() ? [`Message : ${form.message.trim()}`] : []),
  ].join('\n');

export const contactMessage = (form) =>
  [
    `Bonjour ${restaurant.name},`,
    '',
    `Sujet : ${form.subject.trim()}`,
    form.message.trim(),
    '',
    `${form.name.trim()} (${form.email.trim()})`,
  ].join('\n');
