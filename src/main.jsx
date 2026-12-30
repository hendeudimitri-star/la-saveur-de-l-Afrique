import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/gloock/latin-400.css';
import '@fontsource/gloock/latin-ext-400.css';
import '@fontsource-variable/instrument-sans/index.css';
import './base.css';

// Le back-office n'est téléchargé que par ceux qui l'ouvrent.
const isAdmin = /^\/admin(\/|$)/.test(window.location.pathname);
const { default: App } = await (isAdmin ? import('./admin/App.jsx') : import('./site/App.jsx'));

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
