import { motion } from 'framer-motion';
import SectionTitle from '../components/SectionTitle';
import { Link } from 'react-router-dom';
import usePageTitle from '../utils/usePageTitle';

const values = [
  {
    number: '01',
    title: 'Tradition',
    desc: 'Nos recettes sont transmises de génération en génération, préservant l\'authenticité de la cuisine africaine.',
  },
  {
    number: '02',
    title: 'Qualité',
    desc: 'Nous sélectionnons les meilleurs ingrédients, locaux et de saison, pour une expérience gastronomique d\'exception.',
  },
  {
    number: '03',
    title: 'Hospitalité',
    desc: 'Dans la plus pure tradition africaine, chaque client est accueilli comme un membre de la famille.',
  },
  {
    number: '04',
    title: 'Authenticité',
    desc: 'Chaque plat raconte une histoire vraie, celle de l\'Afrique, de ses terres et de ses peuples.',
  },
];

const timeline = [
  { year: '2008', title: 'La vision', desc: 'Notre chef, Paul Biya Mengué, quitte Douala pour perfectionner son art culinaire en Europe.' },
  { year: '2012', title: 'Le retour aux sources', desc: 'De retour en Afrique, il parcourt le continent pour collecter les recettes traditionnelles.' },
  { year: '2015', title: 'Naissance du restaurant', desc: 'La Saveur de l\'Afrique ouvre ses portes à Yaoundé, alliant traditions africaines et gastronomie moderne.' },
  { year: '2018', title: 'Reconnaissance', desc: 'Le restaurant obtient sa première distinction et devient une référence de la cuisine africaine.' },
  { year: '2021', title: 'Nouveau chapitre', desc: 'Après une rénovation complète, le restaurant rouvre avec un cadre encore plus élégant.' },
  { year: '2024', title: 'L\'excellence', desc: 'La Saveur de l\'Afrique est consacré meilleur restaurant traditionnel africain.' },
];

export default function About() {
  usePageTitle("Notre histoire");
  return (
    <>
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 bg-dark overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/photo/banner/banner-hero-section-a-propos.webp"
            alt=""
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-dark/90 via-dark/70 to-dark" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <span className="text-gold text-sm font-medium uppercase tracking-[0.25em]">Notre Histoire</span>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-cream mt-3 mb-6 leading-tight">
              L'histoire d'une passion pour la cuisine africaine
            </h1>
            <p className="text-cream/60 text-lg leading-relaxed">
              De la terre africaine à votre assiette, découvrez le parcours qui a donné naissance
              à une expérience gastronomique unique.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-20 lg:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-gold-dark text-sm font-medium uppercase tracking-[0.2em]">Notre Histoire</span>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-dark mt-3 mb-6 leading-tight">
                Des racines profondes, une cuisine d'exception
              </h2>
              <div className="space-y-4 text-dark/70 leading-relaxed">
                <p>
                  La Saveur de l'Afrique est née d'une passion profonde pour la gastronomie africaine.
                  Notre fondateur, le Chef Paul Biya Mengué, a grandi dans les collines de l'Ouest du Cameroun, au cœur de l'Afrique,
                  bercé par les arômes des épices et des plats mijotés par sa grand-mère.
                </p>
                <p>
                  Après des années de formation dans les plus grandes cuisines d'Europe et d'Afrique,
                  il est revenu à ses racines avec une mission claire : sublimer la cuisine africaine
                  et la faire rayonner à travers le monde.
                </p>
                <p>
                  Chaque plat de notre menu est le fruit d'un travail minutieux de recherche et de
                  développement, alliant techniques modernes et recettes ancestrales. Nous travaillons
                  main dans la main avec des producteurs locaux pour vous offrir le meilleur de l'Afrique.
                </p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <img
                src="/photo/image-section/image-section-notre-histoire.webp"
                alt="Équipe en cuisine"
                loading="lazy"
                className="rounded-2xl shadow-2xl w-full h-[500px] object-cover"
              />
              <div className="absolute -bottom-6 -right-6 bg-gold text-dark rounded-xl p-6 shadow-xl hidden md:block">
                <span className="font-serif text-3xl font-bold">10+</span>
                <p className="text-sm text-dark mt-1">Chefs passionnés</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28 bg-sand">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle subtitle="Nos Valeurs" title="Ce qui nous définit" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-16">
            {values.map((v, index) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-lg transition-all duration-300 group"
              >
                <span className="font-serif text-5xl font-bold text-gold-dark transition-colors duration-300">
                  {v.number}
                </span>
                <h3 className="font-serif text-xl font-bold text-dark mt-4 mb-3">{v.title}</h3>
                <p className="text-dark/60 text-sm leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28 bg-dark relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 right-10 w-72 h-72 border border-gold/20 rounded-full" />
          <div className="absolute bottom-20 left-20 w-96 h-96 border border-gold/10 rounded-full" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle subtitle="Parcours" title="Notre histoire" light />
          <div className="mt-16 relative">
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gold/20 md:-translate-x-px" />
            <div className="space-y-12">
              {timeline.map((item, index) => (
                <motion.div
                  key={item.year}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`relative flex flex-col md:flex-row gap-8 items-start ${
                    index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  <div className="hidden md:block flex-1" />
                  <div className="absolute left-8 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-gold border-4 border-dark shadow-md z-10" />
                  <div className={`flex-1 ml-16 md:ml-0 ${index % 2 === 0 ? 'md:text-right md:pr-12' : 'md:pl-12'}`}>
                    <span className="font-serif text-2xl font-bold text-gold">{item.year}</span>
                    <h3 className="font-serif text-lg font-semibold text-cream mt-1 mb-2">{item.title}</h3>
                    <p className="text-cream/50 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-gold-dark text-sm font-medium uppercase tracking-[0.2em]">Le Chef</span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-dark mt-3 mb-6 leading-tight">
              Une vision, un talent, une signature
            </h2>
            <p className="text-dark/60 max-w-2xl mx-auto mb-10 leading-relaxed">
              Le Chef Paul Biya Mengué met tout son savoir-faire au service de la cuisine africaine.
              Formé aux meilleures écoles, il revisite les classiques avec audace et respect.
            </p>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 bg-forest hover:bg-forest-light text-cream font-semibold px-8 py-3.5 rounded-full transition-all duration-300 text-sm uppercase tracking-wider"
            >
              Découvrir sa cuisine
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  );
}
