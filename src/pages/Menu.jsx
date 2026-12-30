import { useState } from 'react';
import { motion } from 'framer-motion';
import { categories } from '../data/menuData';
import usePageTitle from '../utils/usePageTitle';

export default function Menu() {
  usePageTitle("Notre menu");
  const [activeCategory, setActiveCategory] = useState(categories[0].id);

  const currentCategory = categories.find((c) => c.id === activeCategory);

  return (
    <>
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 bg-dark overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/photo/banner/banner-hero-section-menu.webp"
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
            <span className="text-gold text-sm font-medium uppercase tracking-[0.25em]">Découvrez</span>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-cream mt-3 mb-4">
              Notre Menu
            </h1>
            <p className="text-cream/60 text-lg max-w-2xl mx-auto">
              Une sélection raffinée de plats traditionnels africains, préparés avec des ingrédients d'exception
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-3 mb-16">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-6 py-3 rounded-full text-sm font-medium uppercase tracking-wider transition-all duration-300 ${
                  activeCategory === cat.id
                    ? 'bg-forest text-cream shadow-lg shadow-forest/20'
                    : 'bg-white text-dark-soft hover:bg-sand border border-sand-dark'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <h2 className="sr-only">{currentCategory.name}</h2>
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {currentCategory.items.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {item.badge && (
                    <span className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                      item.badge === 'Signature' || item.badge === 'Premium'
                        ? 'bg-gold text-dark'
                        : 'bg-cream/90 text-dark'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-serif text-xl font-bold text-dark">{item.name}</h3>
                    <span className="text-gold-dark font-bold text-sm whitespace-nowrap ml-4">{item.price}</span>
                  </div>
                  <p className="text-dark/60 text-sm leading-relaxed">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-dark relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 right-20 w-64 h-64 border border-gold/20 rounded-full" />
          <div className="absolute bottom-10 left-10 w-48 h-48 border border-gold/10 rounded-full" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-gold text-sm font-medium uppercase tracking-[0.2em]">Information</span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-cream mt-3 mb-6 leading-tight">
              Menus Dégustation
            </h2>
            <p className="text-cream/60 leading-relaxed mb-8 max-w-xl mx-auto">
              Découvrez notre menu dégustation en 5 ou 7 services, une expérience culinaire complète
              conçue par notre chef pour vous faire voyager à travers les régions d'Afrique.
            </p>
            <div className="grid sm:grid-cols-2 gap-6 max-w-lg mx-auto">
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                <h3 className="font-serif text-lg font-semibold text-gold mb-2">Menu Découverte</h3>
                <p className="text-cream/50 text-sm mb-3">5 services</p>
                <span className="text-cream font-serif text-2xl font-bold">18 000 FCFA</span>
              </div>
              <div className="bg-white/5 rounded-2xl p-6 border border-gold/30">
                <h3 className="font-serif text-lg font-semibold text-gold mb-2">Menu Prestige</h3>
                <p className="text-cream/50 text-sm mb-3">7 services</p>
                <span className="text-cream font-serif text-2xl font-bold">25 000 FCFA</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
