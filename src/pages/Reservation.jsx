import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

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
  const [form, setForm] = useState(initialForm);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Le nom est requis';
    if (!form.phone.trim()) newErrors.phone = 'Le téléphone est requis';
    if (!form.email.trim()) newErrors.email = 'L\'email est requis';
    if (!form.date) newErrors.date = 'La date est requise';
    if (!form.time) newErrors.time = 'L\'heure est requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitted(true);
  };

  const handleNewReservation = () => {
    setForm(initialForm);
    setIsSubmitted(false);
  };

  const timeSlots = [];
  for (let h = 11; h <= 22; h++) {
    timeSlots.push(`${h.toString().padStart(2, '0')}:00`);
    timeSlots.push(`${h.toString().padStart(2, '0')}:30`);
  }

  const today = new Date().toISOString().split('T')[0];

  return (
    <>
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 bg-dark overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/photo/banner/banner-hero-section-reservasion.jpg"
            alt="Réservation"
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
            {isSubmitted ? (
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
                <h2 className="font-serif text-3xl font-bold text-dark mb-4">Réservation confirmée !</h2>
                <p className="text-dark/60 mb-2">
                  Merci <strong className="text-dark">{form.name}</strong>, votre réservation a bien été enregistrée.
                </p>
                <p className="text-dark/60 mb-8">
                  Nous vous attendons le <strong className="text-dark">{form.date}</strong> à <strong className="text-dark">{form.time}</strong> pour <strong className="text-dark">{form.guests} personne(s)</strong>.
                </p>
                <p className="text-dark/40 text-sm mb-8">
                  Un email de confirmation a été envoyé à <strong className="text-dark/60">{form.email}</strong>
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
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl p-8 md:p-12 shadow-sm"
              >
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Nom complet</label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 rounded-xl border ${errors.name ? 'border-red-400' : 'border-sand-dark'} bg-sand/50 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors`}
                      placeholder="Votre nom"
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Téléphone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 rounded-xl border ${errors.phone ? 'border-red-400' : 'border-sand-dark'} bg-sand/50 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors`}
                      placeholder="+237 6XX XXX XXX"
                    />
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Email</label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 rounded-xl border ${errors.email ? 'border-red-400' : 'border-sand-dark'} bg-sand/50 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors`}
                      placeholder="email@exemple.com"
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Date</label>
                    <input
                      type="date"
                      name="date"
                      value={form.date}
                      onChange={handleChange}
                      min={today}
                      className={`w-full px-4 py-3 rounded-xl border ${errors.date ? 'border-red-400' : 'border-sand-dark'} bg-sand/50 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors`}
                    />
                    {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Heure</label>
                    <select
                      name="time"
                      value={form.time}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 rounded-xl border ${errors.time ? 'border-red-400' : 'border-sand-dark'} bg-sand/50 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors`}
                    >
                      <option value="">Sélectionnez une heure</option>
                      {timeSlots.map((slot) => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                    {errors.time && <p className="text-red-500 text-xs mt-1">{errors.time}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Nombre de personnes</label>
                    <select
                      name="guests"
                      value={form.guests}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-xl border border-sand-dark bg-sand/50 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <option key={n} value={n}>{n} {n > 1 ? 'personnes' : 'personne'}</option>
                      ))}
                      <option value="10+">10+ personnes</option>
                    </select>
                  </div>
                </div>
                <div className="mt-6">
                  <label className="block text-sm font-medium text-dark mb-2">Message (optionnel)</label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-sand-dark bg-sand/50 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors resize-none"
                    placeholder="Allergies, occasions spéciales, préférences..."
                  />
                </div>
                <button
                  type="submit"
                  className="w-full mt-8 bg-gold hover:bg-gold-light text-dark font-semibold px-8 py-4 rounded-full transition-all duration-300 text-sm uppercase tracking-wider hover:shadow-lg hover:shadow-gold/25"
                >
                  Confirmer la réservation
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="pb-16 lg:pb-20 bg-cream">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-sand rounded-2xl p-8 text-center">
            <h3 className="font-serif text-xl font-bold text-dark mb-4">Informations</h3>
            <div className="grid sm:grid-cols-3 gap-6 text-sm">
              <div>
                <span className="text-gold font-medium">Horaires</span>
                <p className="text-dark/60 mt-1">Lun-Jeu: 11h30-22h30<br />Ven-Sam: 11h30-23h30<br />Dim: 12h-21h</p>
              </div>
              <div>
                <span className="text-gold font-medium">Téléphone</span>
                <p className="text-dark/60 mt-1">+237 123 456 789</p>
              </div>
              <div>
                <span className="text-gold font-medium">Email</span>
                <p className="text-dark/60 mt-1">contact@lasaveurdelafrique.com</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
