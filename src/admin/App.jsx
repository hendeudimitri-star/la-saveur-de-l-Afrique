import { useCallback, useEffect, useState } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { api } from '../api';
import { SessionContext } from './hooks';
import Auth from './Auth';
import Layout from './Layout';
import Overview from './Overview';
import Reservations from './Reservations';
import Messages from './Messages';
import Items from './Items';
import DocEditor from './DocEditor';
import Account from './Account';
import './admin.css';

const router = createBrowserRouter([{
  element: <Layout />,
  children: [
    { path: '/', element: <Overview /> },
    { path: '/reservations', element: <Reservations /> },
    { path: '/messages', element: <Messages /> },
    { path: '/contenu/:type', element: <Items /> },
    { path: '/reglages/:doc', element: <DocEditor /> },
    { path: '/comptes', element: <Account /> },
    { path: '*', element: <Navigate to="/" replace /> },
  ],
}], { basename: '/admin' });

export default function App() {
  const [session, setSession] = useState(null);
  const [error, setError] = useState('');
  const refresh = useCallback(() => api('/admin/session').then((s) => { setSession(s); setError(''); }, (e) => setError(e.message)), []);
  useEffect(() => { refresh(); }, [refresh]);
  if (error && !session) return <p className="auth-wait" role="alert">{error} <button type="button" className="a-link" onClick={refresh}>Réessayer</button></p>;
  if (!session) return <p className="auth-wait" role="status">Chargement…</p>;
  if (!session.user) return <Auth needsSetup={session.needsSetup} onDone={refresh} />;
  return <SessionContext value={{ user: session.user, refresh }}><RouterProvider router={router} /></SessionContext>;
}
