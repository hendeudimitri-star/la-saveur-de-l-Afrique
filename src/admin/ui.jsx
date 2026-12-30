import { useEffect, useState } from 'react';
import { useBlocker } from 'react-router-dom';
import Dialog from '../Dialog';
import Field from '../Field';
import { thumb } from '../../shared/format';
import { blank, useAdmin } from './hooks';

export const Loading = ({ error, reload }) => (error
  ? <p className="a-error" role="alert">{error} <button type="button" className="a-link" onClick={reload}>Réessayer</button></p>
  : <p role="status">Chargement…</p>);

export function Confirm({ title, text, action, onConfirm, onClose }) {
  return (
    <Dialog label={title} onClose={onClose} className="a-dialog a-confirm">
      <h2>{title}</h2><p>{text}</p>
      <div className="a-actions"><button type="button" className="a-btn a-danger" onClick={onConfirm}>{action}</button><button type="button" className="a-btn a-quiet" onClick={onClose}>Annuler</button></div>
    </Dialog>
  );
}

/** Demande confirmation avant de quitter une page aux modifications non enregistrées. */
export function UnsavedGuard({ dirty }) {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  return blocker.state === 'blocked' && (
    <Confirm title="Quitter sans enregistrer ?" text="Vos modifications sur cette page seront perdues." action="Quitter sans enregistrer" onConfirm={() => blocker.proceed()} onClose={() => blocker.reset()} />
  );
}

export function Check({ label, help, checked, onChange }) {
  return <label className="a-check"><input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} /><span>{label}{help && <small>{help}</small>}</span></label>;
}

function ImageField({ field, value, error, onChange }) {
  const call = useAdmin();
  const [state, setState] = useState({});
  const pick = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) { setState({ error: 'Fichier trop lourd (15 Mo maximum).' }); return; }
    setState({ busy: true });
    try { onChange((await call('/upload', { method: 'POST', raw: file })).url); setState({}); } catch (err) { setState({ error: err.message }); }
  };
  return (
    <div className="a-image" role="group" aria-label={field.label}>
      <span className="label">{field.label}</span>
      <div>
        {value ? <img src={thumb(value)} alt="Aperçu" /> : <span className="a-image-empty">Aucune photo</span>}
        <div className="a-actions">
          <label className="a-btn a-quiet a-file">{state.busy ? 'Envoi…' : value ? 'Remplacer' : 'Ajouter une photo'}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={state.busy} onChange={pick} aria-label={`${field.label} : choisir un fichier`} /></label>
          {value && <button type="button" className="a-link" onClick={() => onChange('')}>Retirer</button>}
        </div>
      </div>
      {(state.error || error) && <p className="field-error" role="alert">{state.error || error}</p>}
    </div>
  );
}

function ListField({ field, value = [], errors, path, onChange }) {
  const set = (i, row) => onChange(value.map((r, j) => (j === i ? row : r)));
  return (
    <div className="a-list">
      {value.map((row, i) => (
        <fieldset key={i}>
          <legend>{field.fixed ? field.fixed[i] : `${field.label} ${i + 1}`}</legend>
          <Fields fields={field.fields} value={row} errors={errors} path={`${path}.${i}.`} onChange={(r) => set(i, r)} />
          {!field.fixed && <button type="button" className="a-link" onClick={() => onChange(value.filter((_, j) => j !== i))}>Retirer</button>}
        </fieldset>
      ))}
      {!field.fixed && <button type="button" className="a-btn a-quiet" onClick={() => onChange([...value, blank(field.fields)])}>Ajouter une {field.one}</button>}
    </div>
  );
}

/** Formulaire généré depuis shared/schema.js. */
export function Fields({ fields, value, errors = {}, onChange, path = '', refs = {} }) {
  return fields.map((f) => {
    const error = errors[path + f.key];
    const set = (v) => onChange({ ...value, [f.key]: v });
    if (f.type === 'bool') return <Check key={f.key} label={f.label} help={f.help} checked={value[f.key]} onChange={set} />;
    if (f.type === 'image') return <ImageField key={f.key} field={f} value={value[f.key]} error={error} onChange={set} />;
    if (f.type === 'list') return <ListField key={f.key} field={f} value={value[f.key]} errors={errors} path={path + f.key} onChange={set} />;
    if (f.type === 'tags') {
      const list = value[f.key] ?? [];
      return <fieldset key={f.key} className="a-tags"><legend className="label">{f.label}</legend>{f.options.map((o) => <Check key={o.value} label={o.label} checked={list.includes(o.value)} onChange={(on) => set(on ? [...list, o.value] : list.filter((x) => x !== o.value))} />)}</fieldset>;
    }
    const common = { label: f.required ? f.label : `${f.label}${f.type === 'time' ? '' : ' (facultatif)'}`, help: f.help, error, value: value[f.key] ?? '', onChange: (e) => set(e.target.value) };
    if (f.type === 'select') {
      const options = f.ref ? (refs[f.ref] ?? []).map((r) => ({ value: String(r.id), label: r.name })) : f.options;
      return <Field key={f.key} as="select" {...common}><option value="">Choisir…</option>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Field>;
    }
    if (f.type === 'textarea') return <Field key={f.key} as="textarea" rows={f.max > 1000 ? 5 : 3} maxLength={f.max} {...common} />;
    return <Field key={f.key} type={f.type === 'number' ? 'number' : f.type ?? 'text'} min={f.type === 'number' ? f.min ?? 0 : undefined} max={f.type === 'number' ? f.max : undefined} maxLength={f.type === 'number' ? undefined : f.max ?? 200} {...common} />;
  });
}
