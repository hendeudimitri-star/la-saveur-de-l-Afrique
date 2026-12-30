import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { api } from '../api';
import { COLLECTIONS, DOCS } from '../../shared/schema';
import { ShellContext, useAdmin, useSession } from './hooks';

const GROUPS = [
  ['', [['/', "Aujourd'hui"], ['/reservations', 'Réservations', 'pending'], ['/messages', 'Messages', 'unread']]],
  ['La carte', ['dishes', 'categories', 'formulas'].map((t) => [`/contenu/${t}`, COLLECTIONS[t].title])],
  ['Le site', [['/reglages/content', DOCS.content.title], ...['gallery', 'testimonials', 'timeline', 'values'].map((t) => [`/contenu/${t}`, COLLECTIONS[t].title])]],
  ['Configuration', [['/reglages/booking', DOCS.booking.title], ['/reglages/settings', DOCS.settings.title], ['/comptes', 'Comptes']]],
];

export default function Layout() {
  const { user, refresh } = useSession();
  const call = useAdmin();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [overview, setOverview] = useState(null);
  const timer = useRef(0);

  const notify = useCallback((message, isError = false) => {
    clearTimeout(timer.current);
    setToast({ message, isError });
    timer.current = setTimeout(() => setToast(null), isError ? 8000 : 4000);
  }, []);
  const refreshOverview = useCallback(() => call('/overview').then(setOverview, () => {}), [call]);

  // Les nouvelles demandes apparaissent sans recharger la page.
  useEffect(() => {
    refreshOverview();
    const id = setInterval(() => { if (!document.hidden) refreshOverview(); }, 30000);
    return () => clearInterval(id);
  }, [refreshOverview, pathname]);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const label = GROUPS.flatMap(([, l]) => l).find(([to]) => to === pathname)?.[1] ?? 'Back-office';
    const n = (overview?.pending ?? 0) + (overview?.unread ?? 0);
    document.title = `${n ? `(${n}) ` : ''}${label} | Back-office`;
  }, [pathname, overview]);

  const shell = useMemo(() => ({ notify, overview, refreshOverview }), [notify, overview, refreshOverview]);
  const logout = () => api('/admin/logout', { method: 'POST' }).then(refresh, (e) => notify(e.message, true));

  return (
    <ShellContext value={shell}>
      <div className="a-shell">
        <header className="a-top">
          <button type="button" className="a-btn a-quiet a-menu" aria-expanded={open} aria-controls="a-nav" onClick={() => setOpen(!open)}>Menu</button>
          <img src="/photo/logo/logo-la-saveur-de-lafrique.png" alt="La Saveur de l'Afrique" width="117" height="40" />
          <a href="/" target="_blank" rel="noreferrer" className="a-link">Voir le site</a>
        </header>
        <nav id="a-nav" className={`a-nav ${open ? 'is-open' : ''}`} aria-label="Back-office">
          {GROUPS.map(([title, links]) => (
            <div key={title}>{title && <h2>{title}</h2>}
              <ul>{links.map(([to, label, count]) => <li key={to}><NavLink to={to} end>{label}{count && overview?.[count] > 0 && <b>{overview[count]}</b>}</NavLink></li>)}</ul>
            </div>
          ))}
          <div className="a-user"><span>{user.name}</span><button type="button" className="a-link" onClick={logout}>Se déconnecter</button></div>
        </nav>
        <main className="a-main"><Outlet /></main>
        <div className="a-toast" role="status">{toast && <p className={toast.isError ? 'is-error' : ''}>{toast.message}</p>}</div>
      </div>
    </ShellContext>
  );
}
