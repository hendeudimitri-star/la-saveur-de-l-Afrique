import { useState } from 'react';
import { api } from '../api';
import Field from '../Field';
import { useSite, useTitle } from './context';
import { ContactLines, Hours, OpenStatus } from './Shell';

const EMPTY = { name: '', email: '', subject: '', message: '', website: '' };

export default function Contact() {
  const { content: c } = useSite();
  useTitle('Contact');
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState({ errors: {} });
  const field = (name) => ({ name, value: form[name], error: state.errors[name], onChange: (e) => { setForm({ ...form, [name]: e.target.value }); setState((s) => ({ ...s, errors: { ...s.errors, [name]: undefined } })); } });
  const submit = async (e) => {
    e.preventDefault();
    const el = e.currentTarget;
    setState({ errors: {}, busy: true });
    try {
      await api('/messages', { method: 'POST', body: form });
      setForm(EMPTY); setState({ errors: {}, sent: true });
    } catch (err) {
      setState({ errors: err.errors, error: err.message });
      const [first] = Object.keys(err.errors);
      if (first) el.elements[first]?.focus();
    }
  };
  return (
    <>
      <header className="page-head theme-chili"><h1>Contact</h1><p>{c.contactIntro}</p></header>
      <div className="wrap section contact">
        {state.sent ? (
          <div className="sent" role="status"><h2>Message bien reçu</h2><p>Merci, nous vous répondrons par email.</p><button type="button" className="link" onClick={() => setState({ errors: {} })}>Écrire un autre message</button></div>
        ) : (
          <form noValidate onSubmit={submit}>
            <h2>Écrivez-nous</h2>
            <Field label="Nom complet" autoComplete="name" {...field('name')} />
            <Field label="Email" type="email" autoComplete="email" {...field('email')} />
            <Field label="Sujet" {...field('subject')} />
            <Field label="Message" as="textarea" rows={6} {...field('message')} />
            <input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={form.website} onChange={field('website').onChange} />
            {state.error && <p className="form-error" role="alert">{state.error}</p>}
            <button type="submit" className="btn" disabled={state.busy}>{state.busy ? 'Envoi…' : 'Envoyer le message'}</button>
          </form>
        )}
        <aside><h2>Passez nous voir</h2><OpenStatus /><ContactLines /><Hours /></aside>
      </div>
    </>
  );
}
