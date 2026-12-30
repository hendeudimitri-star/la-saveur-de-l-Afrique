import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DOCS } from '../../shared/schema';
import { keepErrors, useAdmin, useLoad, useShell } from './hooks';
import { Fields, Loading, UnsavedGuard } from './ui';

function Doc({ doc }) {
  const call = useAdmin();
  const { notify, refreshOverview } = useShell();
  const { data, error, reload, setData } = useLoad(`/docs/${doc}`);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (data) setForm(data); }, [data]);
  if (!form) return <Loading error={error} reload={reload} />;
  const dirty = JSON.stringify(form) !== JSON.stringify(data);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErrors({});
    const el = e.currentTarget;
    try { setData(await call(`/docs/${doc}`, { method: 'PUT', body: form })); notify('Enregistré, visible sur le site'); refreshOverview(); } catch (err) {
      setErrors(err.errors); notify(err.message, true);
      requestAnimationFrame(() => el.querySelector('[aria-invalid=true]')?.focus());
    }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} noValidate className="a-doc">
      <div className="a-head"><h1>{DOCS[doc].title}</h1></div>
      {DOCS[doc].groups.map((g) => <section key={g.title}><h2>{g.title}</h2><div className="a-fields"><Fields fields={g.fields} value={form} errors={errors} onChange={(next) => { setErrors(keepErrors(errors, form, next)); setForm(next); }} /></div></section>)}
      <div className="a-savebar">
        <button type="submit" className="a-btn" disabled={busy || !dirty}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
        {dirty ? <><span>Modifications non enregistrées</span><button type="button" className="a-link" onClick={() => { setForm(data); setErrors({}); }}>Annuler les modifications</button></> : <span>Tout est enregistré</span>}
      </div>
      <UnsavedGuard dirty={dirty} />
    </form>
  );
}

export default function DocEditor() {
  const { doc } = useParams();
  return Object.hasOwn(DOCS, doc) ? <Doc key={doc} doc={doc} /> : <h1>Page introuvable</h1>;
}
