import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FormField from '../components/FormField';
import WhatsAppUnavailable from '../components/WhatsAppUnavailable';
import { openingHours, restaurant } from '../config/restaurant';
import { displayTime, formatDate, getTimeSlots, restaurantNow } from '../utils/booking';
import { isEmail, isPhone } from '../utils/validation';
import { reservationMessage, whatsappUrl } from '../utils/whatsapp';
import usePageTitle from '../utils/usePageTitle';

const initialForm = {
  name: '',
  phone: '',
  email: '',
  date: '',
  time: '',
  guests: '2',
  message: '',
};

export default function Reservation() {
  usePageTitle('Réservation');
  const [form, setForm] = useState(initialForm);
  const [sentUrl, setSentUrl] = useState(null);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [errors, setErrors] = useState({});

  const timeSlots = getTimeSlots(form.date);
  const today = restaurantNow().date;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      // L'heure choisie peut ne plus exister à la nouvelle date.
      if (name === 'date' && !getTimeSlots(value).includes(prev.time)) next.time = '';
      return next;
    });
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Le nom est requis';
    if (!form.phone.trim()) newErrors.phone = 'Le téléphone est requis';
    else if (!isPhone(form.phone)) newErrors.phone = 'Numéro de téléphone invalide';
    if (form.email.trim() && !isEmail(form.email)) newErrors.email = 'Adresse email invalide';
    if (!form.date) newErrors.date = 'La date est requise';
    else if (timeSlots.length === 0) newErrors.date = 'Aucun créneau disponible à cette date';
    else if (!timeSlots.includes(form.time)) newErrors.time = "L'heure est requise";
    setErrors(newErrors);
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const [firstError] = Object.keys(validate());
    if (firstError) {
      e.currentTarget.elements[firstError].focus();
      return;
    }
    const url = whatsappUrl(reservationMessage(form));
    if (!url) {
      setIsUnavailable(true);
      return;
    }
    window.open(url, '_blank', 'noopener');
    setSentUrl(url);
  };

  const handleNewReservation = () => {
    setForm(initialForm);
    setSentUrl(null);
  };

  return (
    <>
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 bg-dark overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/photo/banner/banner-hero-section-reservasion.webp"
            alt=""
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-dark/90 via-dark/70 to-dark" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-gold text-sm font-medium uppercase tracking-[0.25em]">Réservation</span>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-cream mt-3 mb-4">
              Réservez votre table
            </h1>
            <p className="text-cream/60 text-lg max-w-2xl mx-auto">
              Offrez-vous une expérience gastronomique unique. Réservez dès maintenant.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-cream">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            {sentUrl ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-2xl p-12 text-center shadow-sm"
              >
                <div className="w-20 h-20 bg-forest/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10 text-forest" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="font-serif text-3xl font-bold text-dark mb-4">Plus qu'une étape !</h2>
                <p className="text-dark/70 mb-4">
                  Votre demande pour le <strong className="text-dark">{formatDate(form.date)}</strong> à <strong className="text-dark">{displayTime(form.time)}</strong> est
                  prête dans WhatsApp. Appuyez sur <strong className="text-dark">Envoyer</strong> pour nous la transmettre.
                </p>
                <p className="text-dark/70 text-sm mb-8">
                  Votre table sera réservée dès que nous vous aurons répondu. WhatsApp ne s'est pas ouvert ?{' '}
                  <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="text-forest font-semibold underline">Ouvrir WhatsApp</a>
                </p>
                <button
                  onClick={handleNewReservation}
                  className="inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-dark font-semibold px-8 py-3.5 rounded-full transition-all duration-300 text-sm uppercase tracking-wider"
                >
                  Nouvelle réservation
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                noValidate
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl p-8 md:p-12 shadow-sm"
              >
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField label="Nom complet" type="text" name="name" autoComplete="name" value={form.name} onChange={handleChange} error={errors.name} placeholder="Votre nom" />
                  <FormField label="Téléphone" type="tel" name="phone" autoComplete="tel" value={form.phone} onChange={handleChange} error={errors.phone} placeholder="+237 6XX XXX XXX" />
                  <FormField label="Email (optionnel)" type="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} placeholder="email@exemple.com" />
                  <FormField label="Date" type="date" name="date" min={today} value={form.date} onChange={handleChange} error={errors.date} />
                  <FormField label="Heure" as="select" name="time" value={form.time} onChange={handleChange} error={errors.time} disabled={timeSlots.length === 0}>
                    <option value="">
                      {!form.date ? "Choisissez d'abord une date" : timeSlots.length ? 'Sélectionnez une heure' : 'Aucun créneau à cette date'}
                    </option>
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>{displayTime(slot)}</option>
                    ))}
                  </FormField>
                  <FormField label="Nombre de personnes" as="select" name="guests" value={form.guests} onChange={handleChange}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n}>{n} {n > 1 ? 'personnes' : 'personne'}</option>
                    ))}
                    <option value="Plus de 10">Plus de 10 personnes</option>
                  </FormField>
                </div>
                <div className="mt-6">
                  <FormField label="Message (optionnel)" as="textarea" name="message" rows={3} className="resize-none" value={form.message} onChange={handleChange} placeholder="Allergies, occasions spéciales, préférences..." />
                </div>
                {isUnavailable && <WhatsAppUnavailable />}
                <button
                  type="submit"
                  className="w-full mt-8 bg-gold hover:bg-gold-light text-dark font-semibold px-8 py-4 rounded-full transition-all duration-300 text-sm uppercase tracking-wider hover:shadow-lg hover:shadow-gold/25"
                >
                  Demander une réservation sur WhatsApp
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="pb-16 lg:pb-20 bg-cream">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-sand rounded-2xl p-8 text-center">
            <h2 className="font-serif text-xl font-bold text-dark mb-4">Informations</h2>
            <div className="grid sm:grid-cols-3 gap-6 text-sm">
              <div>
                <span className="text-gold-dark font-medium">Horaires</span>
                {openingHours.map((h) => (
                  <p key={h.label} className="text-dark/70 mt-1">{h.label} : {displayTime(h.open)}-{displayTime(h.close)}</p>
                ))}
              </div>
              <div>
                <span className="text-gold-dark font-medium">Téléphone</span>
                <p className="text-dark/70 mt-1">{restaurant.phone}</p>
              </div>
              <div>
                <span className="text-gold-dark font-medium">Email</span>
                <p className="text-dark/70 mt-1 break-words">{restaurant.email}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
