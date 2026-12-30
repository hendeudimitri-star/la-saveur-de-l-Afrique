import { useEffect, useState } from 'react';
import { createBrowserRouter, Outlet, RouterProvider, useLocation, useRouteError } from 'react-router-dom';
import { api } from '../api';
import { SiteContext } from './context';
import Shell from './Shell';
import Home from './Home';
import Menu from './Menu';
import About from './About';
import Gallery from './Gallery';
import Reservation from './Reservation';
import Contact from './Contact';
import NotFound from './NotFound';
import './site.css';

const embedded = document.getElementById('site-data')?.textContent;

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Crash() {
  console.error(useRouteError());
  return <main className="wrap notfound"><h1>Un problème est survenu</h1><p>Rechargez la page pour continuer.</p><a className="btn" href="/">Revenir à l'accueil</a></main>;
}

const router = createBrowserRouter([{
  element: <><ScrollToTop /><Shell><Outlet /></Shell></>,
  errorElement: <Crash />,
  children: [
    { path: '/', element: <Home /> },
    { path: '/menu', element: <Menu /> },
    { path: '/about', element: <About /> },
    { path: '/gallery', element: <Gallery /> },
    { path: '/reservation', element: <Reservation /> },
    { path: '/contact', element: <Contact /> },
    { path: '*', element: <NotFound /> },
  ],
}]);

export default function App() {
  const [site, setSite] = useState(() => (embedded ? JSON.parse(embedded) : null));
  const [error, setError] = useState('');
  useEffect(() => { if (!site) api('/site').then(setSite, (e) => setError(e.message)); }, [site]);
  if (!site) return <p className="wrap" role="status">{error || 'Chargement…'}</p>;
  return <SiteContext value={site}><RouterProvider router={router} /></SiteContext>;
}
