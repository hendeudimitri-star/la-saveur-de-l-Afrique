import { useState } from 'react';
import Field from '../Field';
import { useAdmin, useLoad, useSession, useShell } from './hooks';
import { Confirm, Loading } from './ui';

function SmallForm({ title, fields, action, onSubmit }) {
  const empty = Object.fromEntries(fields.map((f) => [f.name, '']));
  const [form, setForm] = useState(empty);
  const [state, setState] = useState({ errors: {} });
  const submit = async (e) => {
    e.preventDefault(); setState({ errors: {}, busy: true });
    try { await onSubmit(form); setForm(empty); setState({ errors: {} }); } catch (err) { setState({ errors: err.errors, error: err.message }); }
  };
  return (
    <section><h2>{title}</h2>
      <form onSubmit={submit} noValidate className="a-fields">
        {fields.map((f) => <Field key={f.name} {...f} value={form[f.name]} error={state.errors[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />)}
        {state.error && <p className="a-error" role="alert">{state.error}</p>}
        <button type="submit" className="a-btn" disabled={state.busy}>{action}</button>
      </form>
    </section>
  );
}

export default function Account() {
  const call = useAdmin();
  const { user } = useSession();
  const { notify } = useShell();
  const { data, error, reload } = useLoad('/users');
  const [removing, setRemoving] = useState(null);
  return (
    <div className="a-doc">
      <div className="a-head"><h1>Comptes</h1></div>
      <section><h2>Accès au back-office</h2>
        {!data ? <Loading error={error} reload={reload} /> : <ul className="a-items">{data.map((u) => <li key={u.id}><div className="a-item-text"><b>{u.name}</b><p>{u.email}</p></div>{u.id === user.id ? <span>Vous</span> : <button type="button" className="a-link" aria-label={`Supprimer le compte de ${u.name}`} onClick={() => setRemoving(u)}>Supprimer</button>}</li>)}</ul>}
      </section>
      <SmallForm title="Ajouter une personne" action="Créer le compte" fields={[{ name: 'name', label: 'Nom' }, { name: 'email', label: 'Email', type: 'email', autoComplete: 'off' }, { name: 'password', label: 'Mot de passe provisoire', type: 'password', autoComplete: 'new-password', help: '10 caractères minimum. Cette personne aura les mêmes droits que vous.' }]} onSubmit={async (f) => { await call('/users', { method: 'POST', body: f }); notify('Compte créé'); reload(); }} />
      <SmallForm title="Changer mon mot de passe" action="Changer le mot de passe" fields={[{ name: 'current', label: 'Mot de passe actuel', type: 'password', autoComplete: 'current-password' }, { name: 'password', label: 'Nouveau mot de passe', type: 'password', autoComplete: 'new-password', help: '10 caractères minimum. Vos autres appareils seront déconnectés.' }]} onSubmit={async (f) => { await call('/password', { method: 'PUT', body: f }); notify('Mot de passe changé'); }} />
      {removing && <Confirm title="Supprimer ce compte ?" text={`${removing.name} n'aura plus accès au back-office.`} action="Supprimer" onClose={() => setRemoving(null)} onConfirm={async () => { try { await call(`/users/${removing.id}`, { method: 'DELETE' }); notify('Compte supprimé'); } catch (e) { notify(e.message, true); } setRemoving(null); reload(); }} />}
    </div>
  );
}
