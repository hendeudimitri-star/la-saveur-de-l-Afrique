import { Link } from 'react-router-dom';
import SocialLinks from './SocialLinks';
import { openingHours, restaurant } from '../config/restaurant';
import { displayTime } from '../utils/booking';

const quickLinks = [
  { path: '/', label: 'Accueil' },
  { path: '/menu', label: 'Notre Menu' },
  { path: '/about', label: 'À propos' },
  { path: '/gallery', label: 'Galerie' },
  { path: '/reservation', label: 'Réservation' },
  { path: '/contact', label: 'Contact' },
];

export default function Footer() {
  return (
    <footer className="bg-dark text-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/photo/logo/logo-la-saveur-de-lafrique.png"
                alt="La Saveur de l'Afrique"
                className="h-14 w-auto"
              />
            </div>
            <p className="text-cream/60 text-sm leading-relaxed">
              Une expérience culinaire authentique au cœur de la tradition africaine.
              Plats préparés avec passion et des ingrédients soigneusement sélectionnés.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-lg font-semibold text-gold mb-4">Liens rapides</h2>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-cream/60 hover:text-gold transition-colors duration-300 text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-lg font-semibold text-gold mb-4">Horaires</h2>
            <ul className="space-y-2.5 text-sm text-cream/60">
              {openingHours.map((h) => (
                <li key={h.label} className="flex justify-between">
                  <span>{h.label}</span>
                  <span className="text-cream/80">{displayTime(h.open)} - {displayTime(h.close)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-lg font-semibold text-gold mb-4">Contact</h2>
            <ul className="space-y-2.5 text-sm text-cream/60">
              <li className="flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 text-gold shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                <span>{restaurant.street}, {restaurant.city}</span>
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gold shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                <a href={`tel:${restaurant.phone.replace(/\s/g, '')}`} className="hover:text-gold">{restaurant.phone}</a>
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gold shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                <a href={`mailto:${restaurant.email}`} className="hover:text-gold">{restaurant.email}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <SocialLinks linkClassName="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-cream/60 hover:text-gold hover:border-gold transition-all duration-300" />
          <p className="text-cream/70 text-xs">
            &copy; {new Date().getFullYear()} La Saveur de l'Afrique. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
