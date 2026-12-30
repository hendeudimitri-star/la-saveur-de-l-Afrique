import { useState } from 'react';
import { motion } from 'framer-motion';
import FormField from '../components/FormField';
import WhatsAppUnavailable from '../components/WhatsAppUnavailable';
import { openingHours, restaurant } from '../config/restaurant';
import SocialLinks from '../components/SocialLinks';
import { displayTime } from '../utils/booking';
import { isEmail } from '../utils/validation';
import { contactMessage, whatsappUrl } from '../utils/whatsapp';
import usePageTitle from '../utils/usePageTitle';

const initialForm = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  usePageTitle('Contact');
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [sentUrl, setSentUrl] = useState(null);
  const [isUnavailable, setIsUnavailable] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Le nom est requis';
    if (!form.email.trim()) newErrors.email = "L'email est requis";
    else if (!isEmail(form.email)) newErrors.email = 'Adresse email invalide';
    if (!form.subject.trim()) newErrors.subject = 'Le sujet est requis';
    if (!form.message.trim()) newErrors.message = 'Le message est requis';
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
    const url = whatsappUrl(contactMessage(form));
    if (!url) {
      setIsUnavailable(true);
      return;
    }
    window.open(url, '_blank', 'noopener');
    setSentUrl(url);
  };

  return (
    <>
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 bg-dark overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/photo/banner/banner-hero-section-contact.webp"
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
            <span className="text-gold text-sm font-medium uppercase tracking-[0.25em]">Contact</span>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-cream mt-3 mb-4">
              Prenez contact avec nous
            </h1>
            <p className="text-cream/60 text-lg max-w-2xl mx-auto">
              Une question, un événement spécial ? Nous sommes à votre écoute.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="font-serif text-3xl font-bold text-dark mb-8">Envoyez-nous un message</h2>
              {sentUrl ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-forest/5 rounded-2xl p-8 text-center"
                >
                  <div className="w-16 h-16 bg-forest/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-forest" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-dark mb-2">Plus qu'une étape !</h3>
                  <p className="text-dark/70 text-sm">
                    Votre message est prêt dans WhatsApp : appuyez sur <strong>Envoyer</strong> pour nous le transmettre.
                    WhatsApp ne s'est pas ouvert ?{' '}
                    <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="text-forest font-semibold underline">Ouvrir WhatsApp</a>
                  </p>
                  <button
                    onClick={() => { setForm(initialForm); setSentUrl(null); }}
                    className="mt-6 text-gold-dark font-semibold text-sm hover:underline"
                  >
                    Écrire un autre message
                  </button>
                </motion.div>
              ) : (
                <form noValidate onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <FormField label="Nom complet" type="text" name="name" autoComplete="name" value={form.name} onChange={handleChange} error={errors.name} placeholder="Votre nom" />
                    <FormField label="Email" type="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} placeholder="email@exemple.com" />
                  </div>
                  <FormField label="Sujet" type="text" name="subject" value={form.subject} onChange={handleChange} error={errors.subject} placeholder="Sujet de votre message" />
                  <FormField label="Message" as="textarea" name="message" rows={5} className="resize-none" value={form.message} onChange={handleChange} error={errors.message} placeholder="Votre message..." />
                  {isUnavailable && <WhatsAppUnavailable />}
                  <button
                    type="submit"
                    className="w-full bg-forest hover:bg-forest-light text-cream font-semibold px-8 py-4 rounded-full transition-all duration-300 text-sm uppercase tracking-wider hover:shadow-lg hover:shadow-forest/25"
                  >
                    Envoyer sur WhatsApp
                  </button>
                </form>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              <div>
                <h2 className="font-serif text-3xl font-bold text-dark mb-8">Nos coordonnées</h2>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-forest/10 rounded-xl flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-forest" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-dark">Adresse</h3>
                      <p className="text-dark/60 text-sm mt-1">{restaurant.street}<br />{restaurant.city}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-forest/10 rounded-xl flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-forest" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-dark">Téléphone</h3>
                      <p className="text-dark/60 text-sm mt-1"><a href={`tel:${restaurant.phone.replace(/\s/g, '')}`} className="hover:text-forest">{restaurant.phone}</a></p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-forest/10 rounded-xl flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-forest" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-dark">Email</h3>
                      <p className="text-dark/60 text-sm mt-1"><a href={`mailto:${restaurant.email}`} className="hover:text-forest">{restaurant.email}</a></p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-sand-dark pt-8">
                <h3 className="font-serif text-xl font-bold text-dark mb-4">Horaires d'ouverture</h3>
                <div className="space-y-3 text-sm">
                  {openingHours.map((h) => (
                    <div key={h.label} className="flex justify-between py-2 border-b border-sand-dark/50 last:border-b-0">
                      <span className="text-dark/60">{h.label}</span>
                      <span className="font-medium">{displayTime(h.open)} - {displayTime(h.close)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <SocialLinks title="Suivez-nous" className="border-t border-sand-dark pt-8" linkClassName="w-12 h-12 rounded-xl border border-sand-dark flex items-center justify-center text-dark/70 hover:text-forest hover:border-forest transition-all duration-300" />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="h-[400px] relative overflow-hidden">
        <div className="absolute inset-0 bg-sand flex items-center justify-center">
          <div className="text-center">
            <svg className="w-12 h-12 text-gold mx-auto mb-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="text-dark/70">{restaurant.street}, {restaurant.city}</p>
          </div>
        </div>
      </section>
    </>
  );
}
