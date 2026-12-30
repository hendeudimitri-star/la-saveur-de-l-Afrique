import { useEffect, useState } from 'react';
import { api } from '../api';
import Field from '../Field';

export default function Auth({ needsSetup, onDone }) {
  const [form, setForm] = useState({ code: '', name: '', email: '', password: '' });
  const [state, setState] = useState({ errors: {} });
  useEffect(() => { document.title = needsSetup ? 'Créer le compte | Back-office' : 'Connexion | Back-office'; }, [needsSetup]);
  const field = (name) => ({ name, value: form[name], error: state.errors[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  const submit = async (e) => {
    e.preventDefault();
    setState({ errors: {}, busy: true });
    try { await api(needsSetup ? '/admin/setup' : '/admin/login', { method: 'POST', body: form }); await onDone(); } catch (err) { setState({ errors: err.errors, error: err.message }); }
  };
  return (
    <main className="auth">
      <form onSubmit={submit} noValidate>
        <img src="/photo/logo/logo-la-saveur-de-lafrique.png" alt="La Saveur de l'Afrique" width="199" height="68" />
        <h1>{needsSetup ? 'Créez votre compte' : 'Connexion au back-office'}</h1>
        {needsSetup && <><p>Ce premier compte administrera le site. Le code d'installation s'affiche dans la fenêtre où le serveur a été lancé.</p><Field label="Code d'installation" autoComplete="off" {...field('code')} /><Field label="Votre nom" autoComplete="name" {...field('name')} /></>}
        <Field label="Email" type="email" autoComplete="username" {...field('email')} />
        <Field label="Mot de passe" type="password" autoComplete={needsSetup ? 'new-password' : 'current-password'} help={needsSetup ? '10 caractères minimum' : undefined} {...field('password')} />
        {state.error && <p className="a-error" role="alert">{state.error}</p>}
        <button type="submit" className="a-btn" disabled={state.busy}>{needsSetup ? 'Créer le compte' : 'Se connecter'}</button>
        <a href="/" className="a-link">Revenir au site</a>
      </form>
    </main>
  );
}
