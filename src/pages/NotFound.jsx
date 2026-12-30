import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import usePageTitle from '../utils/usePageTitle';

export default function NotFound() {
  usePageTitle("Page non trouvée");
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4">
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <span aria-hidden="true" className="font-serif text-[150px] md:text-[200px] font-bold text-gold/20 leading-none">404</span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-[-30px]"
        >
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-dark mb-4">Page non trouvée</h1>
          <p className="text-dark/60 mb-8 max-w-md mx-auto">
            Désolé, cette page n'existe pas. Peut-être devriez-vous plutôt consulter notre menu ?
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-forest hover:bg-forest-light text-cream font-semibold px-8 py-3.5 rounded-full transition-all duration-300 text-sm uppercase tracking-wider"
          >
            Retour à l'accueil
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
