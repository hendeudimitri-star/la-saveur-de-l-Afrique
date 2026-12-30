import { restaurant } from '../config/restaurant';
import { whatsappUrl } from '../utils/whatsapp';

const icons = {
  Facebook: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
  Instagram: 'M16 4H8a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4zm-4 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm3.5-6.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z',
  Twitter: 'M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z',
  WhatsApp: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',
};

const links = Object.entries({ ...restaurant.social, WhatsApp: whatsappUrl() }).filter(([, url]) => url);

export default function SocialLinks({ title, className = '', linkClassName }) {
  if (links.length === 0) return null;
  return (
    <div className={className}>
      {title && <h3 className="font-serif text-xl font-bold text-dark mb-4">{title}</h3>}
      <div className="flex gap-4">
        {links.map(([name, url]) => (
          <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name} className={linkClassName}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d={icons[name]} />
            </svg>
          </a>
        ))}
      </div>
    </div>
  );
}
