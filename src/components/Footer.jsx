import { Link } from 'react-router-dom';

const quickLinks = [
  { path: '/', label: 'Accueil' },
  { path: '/menu', label: 'Notre Menu' },
  { path: '/about', label: 'À propos' },
  { path: '/gallery', label: 'Galerie' },
  { path: '/reservation', label: 'Réservation' },
  { path: '/contact', label: 'Contact' },
];

const socialLinks = [
  { name: 'Facebook', icon: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z' },
  { name: 'Instagram', icon: 'M16 4H8a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4zm-4 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm3.5-6.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z' },
  { name: 'Twitter', icon: 'M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z' },
  { name: 'WhatsApp', icon: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z' },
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
            <h3 className="font-serif text-lg font-semibold text-gold mb-4">Liens rapides</h3>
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
            <h3 className="font-serif text-lg font-semibold text-gold mb-4">Horaires</h3>
            <ul className="space-y-2.5 text-sm text-cream/60">
              <li className="flex justify-between">
                <span>Lundi - Jeudi</span>
                <span className="text-cream/80">11h30 - 22h30</span>
              </li>
              <li className="flex justify-between">
                <span>Vendredi - Samedi</span>
                <span className="text-cream/80">11h30 - 23h30</span>
              </li>
              <li className="flex justify-between">
                <span>Dimanche</span>
                <span className="text-cream/80">12h00 - 21h00</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-gold mb-4">Contact</h3>
            <ul className="space-y-2.5 text-sm text-cream/60">
              <li className="flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 text-gold shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                <span>123 Boulevard de la République, Yaoundé, Cameroun — Afrique</span>
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gold shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                <span>+237 123 456 789</span>
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gold shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                <span>contact@lasaveurdelafrique.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href="#"
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-cream/60 hover:text-gold hover:border-gold transition-all duration-300 group"
                aria-label={social.name}
              >
                <svg className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d={social.icon} />
                </svg>
              </a>
            ))}
          </div>
          <p className="text-cream/40 text-xs">
            &copy; {new Date().getFullYear()} La Saveur de l'Afrique. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
