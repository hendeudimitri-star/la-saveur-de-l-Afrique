import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { galleryImages } from '../data/galleryData';
import usePageTitle from '../utils/usePageTitle';

const categories = ['Toutes', ...new Set(galleryImages.map((img) => img.category))];

export default function Gallery() {
  usePageTitle("Galerie");
  const [activeFilter, setActiveFilter] = useState('Toutes');
  const [selectedImage, setSelectedImage] = useState(null);

  const closeRef = useRef(null);
  const isOpen = selectedImage !== null;

  useEffect(() => {
    if (!isOpen) return;
    const trigger = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedImage(null);
      // « Fermer » est le seul élément interactif : le focus y reste.
      if (e.key === 'Tab') e.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
      trigger?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

  const filteredImages = activeFilter === 'Toutes'
    ? galleryImages
    : galleryImages.filter((img) => img.category === activeFilter);

  return (
    <>
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 bg-dark overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/photo/banner/banner-hero-section-galerie.webp"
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
            <span className="text-gold text-sm font-medium uppercase tracking-[0.25em]">Galerie</span>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-cream mt-3 mb-4">
              Notre univers en images
            </h1>
            <p className="text-cream/60 text-lg max-w-2xl mx-auto">
              Plongez dans l'ambiance de La Saveur de l'Afrique à travers nos photos
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={activeFilter === cat}
                onClick={() => setActiveFilter(cat)}
                className={`px-6 py-3 rounded-full text-sm font-medium uppercase tracking-wider transition-all duration-300 ${
                  activeFilter === cat
                    ? 'bg-forest text-cream shadow-lg shadow-forest/20'
                    : 'bg-white text-dark-soft hover:bg-sand border border-sand-dark'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <motion.div layout className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredImages.map((img) => (
                <motion.button
                  type="button"
                  aria-label={`Agrandir : ${img.alt}`}
                  key={img.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="block w-full text-left break-inside-avoid cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300"
                  onClick={() => setSelectedImage(img)}
                >
                  <img
                    src={img.thumb}
                    alt={img.alt}
                    width={img.width}
                    height={img.height}
                    loading="lazy"
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-dark/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <svg className="w-10 h-10 text-cream" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                    </svg>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-dark/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <p className="text-cream text-sm font-medium">{img.alt}</p>
                    <span className="text-cream/60 text-xs">{img.category}</span>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={selectedImage.alt}
            className="fixed inset-0 z-50 bg-dark/95 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={() => setSelectedImage(null)}
              className="absolute top-6 right-6 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-cream transition-colors"
              aria-label="Fermer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <motion.img
              key={selectedImage.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              src={selectedImage.src}
              alt={selectedImage.alt}
              className="max-w-full max-h-[85vh] object-contain rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center">
              <p className="text-cream font-medium">{selectedImage.alt}</p>
              <span className="text-cream/50 text-sm">{selectedImage.category}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
