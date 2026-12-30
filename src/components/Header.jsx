import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { path: '/', label: 'Accueil' },
  { path: '/menu', label: 'Menu' },
  { path: '/about', label: 'À propos' },
  { path: '/gallery', label: 'Galerie' },
  { path: '/reservation', label: 'Réservation' },
  { path: '/contact', label: 'Contact' },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Seules les pages connues ont une bannière sombre derrière l'en-tête.
  const isSolid = isScrolled || !navLinks.some((link) => link.path === location.pathname);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isSolid
          ? 'bg-cream/95 backdrop-blur-md shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/photo/logo/logo-la-saveur-de-lafrique.png"
              alt="La Saveur de l'Afrique"
              className="h-12 w-auto transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`relative text-sm font-medium uppercase tracking-wider transition-colors duration-300 ${
                  isSolid ? 'text-dark-soft hover:text-forest' : 'text-white/90 hover:text-white'
                } ${
                  location.pathname === link.path ? 'after:scale-x-100' : ''
                } after:absolute after:bottom-[-4px] after:left-0 after:w-full after:h-[2px] after:bg-gold after:scale-x-0 after:transition-transform after:duration-300 hover:after:scale-x-100`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <Link
            to="/reservation"
            className="hidden lg:inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-dark font-semibold px-6 py-2.5 rounded-full transition-all duration-300 hover:shadow-lg hover:shadow-gold/25 text-sm uppercase tracking-wider"
          >
            Réserver
          </Link>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`lg:hidden relative w-8 h-8 flex items-center justify-center transition-colors ${
              isSolid ? 'text-dark' : 'text-white'
            }`}
            aria-label="Menu"
            aria-expanded={isMobileMenuOpen}
          >
            <div className="flex flex-col gap-1.5">
              <span className={`block w-6 h-[2px] transition-all duration-300 ${
                isSolid ? 'bg-dark' : 'bg-white'
              } ${isMobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
              <span className={`block w-6 h-[2px] transition-all duration-300 ${
                isSolid ? 'bg-dark' : 'bg-white'
              } ${isMobileMenuOpen ? 'opacity-0' : ''}`} />
              <span className={`block w-6 h-[2px] transition-all duration-300 ${
                isSolid ? 'bg-dark' : 'bg-white'
              } ${isMobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
            </div>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden bg-cream/98 backdrop-blur-md border-t border-sand-dark overflow-hidden"
          >
            <div className="px-4 py-6 space-y-2">
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.path}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link
                    to={link.path}
                    className={`block py-3 px-4 rounded-lg text-sm font-medium uppercase tracking-wider transition-all ${
                      location.pathname === link.path
                        ? 'text-forest bg-forest/5'
                        : 'text-dark-soft hover:text-forest hover:bg-sand'
                    }`}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Link
                  to="/reservation"
                  className="block text-center mt-4 bg-gold hover:bg-gold-light text-dark font-semibold px-6 py-3 rounded-full transition-all text-sm uppercase tracking-wider"
                >
                  Réserver une table
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
