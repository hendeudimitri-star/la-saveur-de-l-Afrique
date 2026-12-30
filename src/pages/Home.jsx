import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import SectionTitle from '../components/SectionTitle';
import { testimonials } from '../data/testimonials';
import { categories } from '../data/menuData';
import { galleryImages } from '../data/galleryData';
import usePageTitle from '../utils/usePageTitle';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-50px' },
  transition: { duration: 0.6 },
};

// Nom, prix et photo viennent du menu : seul le résumé est propre à l'accueil.
const menuItems = categories.flatMap((c) => c.items);
const popularPlats = [
  { id: 7, desc: 'Poulet fermier braisé aux légumes et plantain' },
  { id: 8, desc: "Feuilles d'eru mijotées aux crevettes et viande fumée" },
  { id: 9, desc: 'Gâteau de niébé cuit à la vapeur façon traditionnelle' },
  { id: 11, desc: 'Poisson grillé au bois, épices et plantain' },
  { id: 10, desc: 'Pâte de maïs fermentée aux feuilles de manioc' },
  { id: 17, desc: 'Poisson mijoté sauce noire et plantain vapeur', name: 'Bongo tchobi plantain' },
].map((plat) => ({ ...menuItems.find((item) => item.id === plat.id), ...plat }));

const galleryPreview = [1, 2, 3, 5, 6, 9, 8, 10].map((id) => galleryImages.find((img) => img.id === id));

const savoirFaire = [
  { icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253', title: 'Recettes Authentiques', desc: 'Transmises de génération en génération, nos recettes respectent la tradition africaine.' },
  { icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', title: 'Produits Frais', desc: 'Ingrédients soigneusement sélectionnés, directement des marchés locaux africains.' },
  { icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z', title: 'Savoir-Faire Artisanal', desc: 'Chaque plat est préparé avec passion par notre chef et son équipe experte.' },
  { icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z', title: 'Hospitalité Légendaire', desc: 'Un accueil chaleureux qui vous fait sentir comme à la maison, dans la plus pure tradition africaine.' },
];

function StarRating({ rating }) {
  return (
    <div className="flex gap-1" role="img" aria-label={`Note : ${rating} sur 5`}>
      {[...Array(5)].map((_, i) => (
        <svg key={i} className={`w-4 h-4 ${i < rating ? 'text-gold' : 'text-dark/20'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function Home() {
  usePageTitle("Cuisine Africaine Haut de Gamme");
  return (
    <>
      <section className="relative h-screen min-h-[600px] flex items-center">
        <div className="absolute inset-0">
          <img
            src="/photo/banner/banner-hero-section-home-page.webp"
            alt="Cuisine africaine traditionnelle"
            fetchPriority="high"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-dark/80 via-dark/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark/40 via-transparent to-dark/20" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-3xl"
          >
            <motion.span
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="inline-block text-gold font-medium text-sm uppercase tracking-[0.25em] mb-4"
            >
              La Saveur de l'Afrique
            </motion.span>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-cream leading-tight mb-6">
              Découvrez les saveurs authentiques de l'Afrique
            </h1>
            <p className="text-lg sm:text-xl text-cream/80 max-w-2xl mb-10 leading-relaxed">
              Une cuisine traditionnelle préparée avec passion et héritage, dans un cadre élégant et chaleureux.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-dark font-semibold px-8 py-3.5 rounded-full transition-all duration-300 hover:shadow-xl hover:shadow-gold/25 text-sm uppercase tracking-wider"
              >
                Voir le menu
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </Link>
              <Link
                to="/reservation"
                className="inline-flex items-center gap-2 border-2 border-cream/30 hover:border-cream/60 text-cream font-semibold px-8 py-3.5 rounded-full transition-all duration-300 text-sm uppercase tracking-wider"
              >
                Réserver une table
              </Link>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-6 h-10 border-2 border-cream/30 rounded-full flex justify-center"
          >
            <div className="w-1 h-3 bg-cream/50 rounded-full mt-2" />
          </motion.div>
        </motion.div>
      </section>

      <section className="py-20 lg:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div {...fadeUp}>
              <span className="text-gold-dark text-sm font-medium uppercase tracking-[0.2em]">Bienvenue</span>
              <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-dark mt-3 mb-6 leading-tight">
                Une cuisine qui raconte une histoire
              </h2>
              <p className="text-dark/70 leading-relaxed mb-6">
                Bienvenue à La Saveur de l'Afrique, où chaque plat est une invitation au voyage à travers l'Afrique.
                Notre chef puise dans les traditions culinaires africaines pour vous offrir
                une expérience gastronomique authentique et raffinée.
              </p>
              <p className="text-dark/70 leading-relaxed mb-8">
                Des ingrédients frais soigneusement sélectionnés, des épices venues d'Afrique,
                et un savoir-faire transmis de génération en génération : voilà la promesse
                d'un dîner inoubliable.
              </p>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-forest font-semibold hover:text-forest-light transition-colors group"
              >
                Notre histoire
                <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <img
                src="/photo/image-section/image-section-bienvenue.webp"
                alt="Chef africain en cuisine"
                loading="lazy"
                className="rounded-2xl shadow-2xl w-full h-[500px] object-cover"
              />
              <div className="absolute -bottom-6 -left-6 bg-forest text-cream rounded-xl p-6 shadow-xl hidden md:block">
                <span className="font-serif text-3xl font-bold">15+</span>
                <p className="text-sm text-cream/70 mt-1">Années d'excellence</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28 bg-sand">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle subtitle="Notre Menu" title="Plats populaires" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-16">
            {popularPlats.map((plat, index) => (
              <motion.div
                key={plat.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={plat.image}
                    alt={plat.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-serif text-xl font-bold text-dark">{plat.name}</h3>
                    <span className="text-gold-dark font-semibold text-sm whitespace-nowrap ml-4">{plat.price}</span>
                  </div>
                  <p className="text-dark/60 text-sm leading-relaxed">{plat.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 bg-forest hover:bg-forest-light text-cream font-semibold px-8 py-3.5 rounded-full transition-all duration-300 text-sm uppercase tracking-wider"
            >
              Voir tout le menu
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="py-20 lg:py-28 bg-dark relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-72 h-72 border border-gold/20 rounded-full" />
          <div className="absolute bottom-20 right-20 w-96 h-96 border border-gold/10 rounded-full" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle subtitle="Notre Savoir-Faire" title="L'excellence africaine" light />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-16">
            {savoirFaire.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center group"
              >
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-forest/20 flex items-center justify-center group-hover:bg-gold/20 transition-colors duration-300">
                  <svg className="w-8 h-8 text-gold" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                  </svg>
                </div>
                <h3 className="font-serif text-xl font-semibold text-cream mb-3">{item.title}</h3>
                <p className="text-cream/60 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle subtitle="Témoignages" title="Ce que disent nos clients" />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
            {testimonials.map((t, index) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <StarRating rating={t.rating} />
                <p className="text-dark/70 text-sm leading-relaxed mt-4 mb-6 italic">"{t.content}"</p>
                <div className="flex items-center gap-3">
                  <img src={t.image} alt="" loading="lazy" className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="text-sm font-semibold text-dark">{t.name}</p>
                    <p className="text-xs text-dark/70">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28 bg-sand">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle subtitle="Galerie" title="Notre univers en images" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-16">
            {galleryPreview.map((img, i) => (
              <motion.div
                key={img.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="relative overflow-hidden rounded-xl aspect-square group"
              >
                <Link to="/gallery" aria-label={`${img.alt} : voir la galerie`} className="block w-full h-full">
                <img
                  src={img.thumb}
                  alt=""
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-dark/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <svg className="w-8 h-8 text-cream" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                  </svg>
                </div>
                </Link>
              </motion.div>
            ))}
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 border-2 border-dark/20 hover:border-dark/40 text-dark font-semibold px-8 py-3.5 rounded-full transition-all duration-300 text-sm uppercase tracking-wider"
            >
              Voir plus de photos
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="relative py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img
              src="/photo/banner/banner-hero-section-reservasion.webp"
            alt=""
            loading="lazy"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-dark/85 via-dark/75 to-dark/85" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-gold text-sm font-medium uppercase tracking-[0.2em]">Réservation</span>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-cream mt-3 mb-6 leading-tight">
              Prêt à vivre une expérience culinaire unique ?
            </h2>
            <p className="text-cream/70 text-lg mb-10 max-w-xl mx-auto">
              Réservez votre table dès maintenant et laissez-vous transporter par les saveurs authentiques de l'Afrique.
            </p>
            <Link
              to="/reservation"
              className="inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-dark font-semibold px-10 py-4 rounded-full transition-all duration-300 hover:shadow-xl hover:shadow-gold/25 text-sm uppercase tracking-wider"
            >
              Réserver une table
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  );
}
