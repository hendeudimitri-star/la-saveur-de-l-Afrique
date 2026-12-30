import { restaurant } from '../config/restaurant';

export default function WhatsAppUnavailable() {
  return (
    <p role="alert" className="mt-6 rounded-xl border border-red-600 p-4 text-sm text-red-700">
      L'envoi par WhatsApp n'est pas encore disponible et votre message n'a pas été transmis.
      Écrivez-nous à <a className="underline" href={`mailto:${restaurant.email}`}>{restaurant.email}</a>.
    </p>
  );
}
