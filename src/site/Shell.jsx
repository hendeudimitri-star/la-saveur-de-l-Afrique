import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { displayTime, openStatus } from '../../shared/booking';
import { DAYS } from '../../shared/schema';
import { whatsappUrl } from '../../shared/format';
import { useSite } from './context';

const LINKS = [['/menu', 'La carte'], ['/about', 'Notre histoire'], ['/gallery', 'Galerie'], ['/contact', 'Contact']];
const tel = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`;

export function OpenStatus() {
  const { booking } = useSite();
  const [status, setStatus] = useState(() => openStatus(booking));
  useEffect(() => {
    const id = setInterval(() => setStatus(openStatus(booking)), 60000);
    return () => clearInterval(id);
  }, [booking]);
  return <span className={`status ${status.open ? 'is-open' : ''}`}>{status.label}</span>;
}

/** Horaires, jours identiques regroupés, à partir du lundi. */
export function Hours() {
  const { booking } = useSite();
  const rows = [];
  for (const i of [1, 2, 3, 4, 5, 6, 0]) {
    const h = booking.hours[i];
    const text = h.closed ? 'Fermé' : `${displayTime(h.open)} – ${displayTime(h.close)}`;
    const last = rows.at(-1);
    if (last?.text === text) last.to = DAYS[i];
    else rows.push({ from: DAYS[i], text });
  }
  return (
    <dl className="hours">
      {rows.map((r) => <div key={r.from}><dt>{r.to ? `${r.from} – ${r.to}` : r.from}</dt><dd>{r.text}</dd></div>)}
    </dl>
  );
}

export function ContactLines() {
  const { settings: s } = useSite();
  const maps = s.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name}, ${s.street}, ${s.city}`)}`;
  return (
    <ul className="lines">
      {s.street && <li>{s.street}<br />{s.city}<br /><a href={maps} target="_blank" rel="noopener noreferrer">Voir l'itinéraire</a></li>}
      {s.phone && <li><a href={tel(s.phone)}>{s.phone}</a></li>}
      {s.whatsapp && <li><a href={whatsappUrl(s.whatsapp)} target="_blank" rel="noopener noreferrer">Écrire sur WhatsApp</a></li>}
      {s.email && <li><a href={`mailto:${s.email}`}>{s.email}</a></li>}
    </ul>
  );
}

function Header() {
  const { settings: s } = useSite();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);
  return (
    <header className="header">
      {s.announcementActive && s.announcement && <p className="announce">{s.announcement}</p>}
      <div className="bar">
        <Link to="/" className="logo"><img src="/photo/logo/logo-la-saveur-de-lafrique.png" width="199" height="68" alt={`${s.name}, accueil`} /></Link>
        <OpenStatus />
        <nav id="nav" className={open ? 'nav is-open' : 'nav'} aria-label="Navigation principale">
          {LINKS.map(([to, label]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>)}
        </nav>
        <Link to="/reservation" className="btn btn-small header-book">Réserver</Link>
        <button type="button" className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
          <span className="sr">Menu</span><i /><i />
        </button>
      </div>
    </header>
  );
}

function Footer() {
  const { settings: s } = useSite();
  const social = [['Facebook', s.facebook], ['Instagram', s.instagram], ['TikTok', s.tiktok], ['X', s.twitter]].filter(([, url]) => url);
  return (
    <footer className="footer">
      <div className="wax" aria-hidden="true" />
      <div className="wrap footer-grid">
        <p className="footer-name">{s.name}</p>
        <div><h2>Nous trouver</h2><ContactLines /></div>
        <div><h2>Horaires</h2><Hours /></div>
        <nav aria-label="Pied de page"><h2>Explorer</h2>
          <ul className="lines">{[...LINKS, ['/reservation', 'Réserver une table']].map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
        </nav>
      </div>
      <div className="wrap footer-end">
        <span>© {new Date().getFullYear()} {s.name}</span>
        {social.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name}</a>)}
      </div>
    </footer>
  );
}

export default function Shell({ children }) {
  const { settings: s } = useSite();
  const { pathname } = useLocation();
  return (
    <>
      <a href="#main" className="skip">Aller au contenu</a>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      <nav className={`dock ${pathname === '/reservation' ? 'is-hidden' : ''}`} aria-label="Accès rapide">
        <Link to="/menu">La carte</Link>
        {s.whatsapp ? <a href={whatsappUrl(s.whatsapp)} target="_blank" rel="noopener noreferrer">WhatsApp</a> : s.phone && <a href={tel(s.phone)}>Appeler</a>}
        <Link to="/reservation" className="dock-main">Réserver</Link>
      </nav>
    </>
  );
}
