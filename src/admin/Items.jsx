import { useState } from 'react';
import { useParams } from 'react-router-dom';
import Dialog from '../Dialog';
import Field from '../Field';
import { COLLECTIONS } from '../../shared/schema';
import { price, thumb } from '../../shared/format';
import { blank, keepErrors, useAdmin, useLoad, useShell } from './hooks';
import { Check, Confirm, Fields, Loading } from './ui';

function Editor({ type, initial, refs, onClose, onSaved }) {
  const call = useAdmin();
  const { fields, one, name } = COLLECTIONS[type];
  const [form, setForm] = useState(initial);
  const [state, setState] = useState({ errors: {} });
  const submit = async (e) => {
    e.preventDefault(); setState({ errors: {}, busy: true });
    try { await call(`/items/${type}${form.id ? `/${form.id}` : ''}`, { method: form.id ? 'PUT' : 'POST', body: form }); onSaved(); } catch (err) { setState({ errors: err.errors, error: err.message }); }
  };
  const title = form.id ? `Modifier : ${initial[name]}` : `Ajouter : ${one}`;
  return (
    <Dialog label={title} onClose={onClose} className="a-dialog">
      <form onSubmit={submit} noValidate>
        <h2>{title}</h2>
        <Fields fields={fields} value={form} errors={state.errors} refs={refs} onChange={(next) => { setState((s) => ({ ...s, errors: keepErrors(s.errors, form, next) })); setForm(next); }} />
        {state.error && <p className="a-error" role="alert">{state.error}</p>}
        <div className="a-actions a-sticky"><button type="submit" className="a-btn" disabled={state.busy}>Enregistrer</button><button type="button" className="a-btn a-quiet" onClick={onClose}>Annuler</button></div>
      </form>
    </Dialog>
  );
}

function Collection({ type }) {
  const { title, fields, name } = COLLECTIONS[type];
  const call = useAdmin();
  const { notify, refreshOverview } = useShell();
  const { data, error, reload, setData } = useLoad(`/items/${type}`);
  const categories = useLoad('/items/categories').data ?? [];
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [filter, setFilter] = useState('');
  const [q, setQ] = useState('');

  const isDishes = type === 'dishes';
  const list = (data ?? []).filter((i) => (!isDishes || !filter || i.category === filter) && i[name].toLowerCase().includes(q.trim().toLowerCase()));
  const run = async (fn, text) => { try { await fn(); if (text) notify(text); } catch (e) { notify(e.message, true); } reload(); refreshOverview(); };
  const toggle = (item, key) => (on) => {
    setData(data.map((i) => (i.id === item.id ? { ...i, [key]: on } : i)));
    run(() => call(`/items/${type}/${item.id}`, { method: 'PUT', body: { ...item, [key]: on } }), 'Enregistré');
  };
  const move = (index, step) => { // échange avec le voisin affiché
    const ids = data.map((i) => i.id);
    const a = ids.indexOf(list[index].id); const b = ids.indexOf(list[index + step].id);
    [ids[a], ids[b]] = [ids[b], ids[a]];
    setData(ids.map((id) => data.find((i) => i.id === id)));
    run(() => call(`/items/${type}/order`, { method: 'PUT', body: { ids } }));
  };
  const toggles = fields.filter((f) => f.type === 'bool');
  const detail = (i) => (isDishes ? `${categories.find((c) => String(c.id) === i.category)?.name ?? ''}, ${price(i)}` : type === 'formulas' ? price(i) : i.category ?? i.role ?? i.year ?? i.intro ?? i.desc);

  return (
    <>
      <div className="a-head"><h1>{title}</h1><button type="button" className="a-btn" onClick={() => setEditing({ ...blank(fields), ...(isDishes ? { category: filter } : {}) })}>Ajouter</button></div>
      {(isDishes || data?.length > 12) && (
        <div className="a-filters">
          {isDishes && <Field label="Catégorie" as="select" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">Toutes</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Field>}
          <Field label="Rechercher" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      )}
      {!data ? <Loading error={error} reload={reload} /> : list.length === 0 && <p className="a-empty">{data.length ? 'Aucun résultat.' : "Rien ici pour l'instant. Utilisez « Ajouter » pour commencer."}</p>}
      <ul className="a-items">{list.map((item, i) => (
        <li key={item.id}>
          <div className="a-move">
            <button type="button" disabled={i === 0} aria-label={`Monter ${item[name]}`} onClick={() => move(i, -1)}>↑</button>
            <button type="button" disabled={i === list.length - 1} aria-label={`Descendre ${item[name]}`} onClick={() => move(i, 1)}>↓</button>
          </div>
          {'image' in item && (item.image ? <img src={thumb(item.image)} alt="" loading="lazy" /> : <span className="a-noimg" />)}
          <div className="a-item-text"><button type="button" onClick={() => setEditing(item)}>{item[name]}</button><p>{detail(item)}</p></div>
          <div className="a-toggles">{toggles.map((f) => <Check key={f.key} label={f.key === 'published' ? 'Visible' : f.key === 'featured' ? 'En vedette' : f.label} checked={item[f.key]} onChange={toggle(item, f.key)} />)}</div>
          <div className="a-actions"><button type="button" className="a-link" aria-label={`Modifier ${item[name]}`} onClick={() => setEditing(item)}>Modifier</button><button type="button" className="a-link" aria-label={`Supprimer ${item[name]}`} onClick={() => setRemoving(item)}>Supprimer</button></div>
        </li>
      ))}</ul>
      {editing && <Editor type={type} initial={editing} refs={{ categories }} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); run(async () => {}, 'Enregistré, visible sur le site'); }} />}
      {removing && <Confirm title={`Supprimer « ${removing[name]} » ?`} text="Cette suppression est définitive. Pour le retirer provisoirement, décochez plutôt « Visible »." action="Supprimer" onClose={() => setRemoving(null)} onConfirm={() => { run(() => call(`/items/${type}/${removing.id}`, { method: 'DELETE' }), 'Supprimé'); setRemoving(null); }} />}
    </>
  );
}

export default function Items() {
  const { type } = useParams();
  return Object.hasOwn(COLLECTIONS, type) ? <Collection key={type} type={type} /> : <h1>Page introuvable</h1>;
}
