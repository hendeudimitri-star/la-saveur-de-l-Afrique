import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Dialog from '../Dialog';
import Field from '../Field';
import { addDays, displayTime, formatDate, restaurantNow } from '../../shared/booking';
import { OCCUPYING, STATUSES } from '../../shared/schema';
import { whatsappUrl } from '../../shared/format';
import { useAdmin, useLoad, useShell } from './hooks';
import { Confirm, Loading } from './ui';

// Actions proposées selon l'état de la réservation.
const NEXT = {
  pending: [['confirmed', 'Confirmer'], ['declined', 'Refuser']],
  confirmed: [['arrived', 'Client venu'], ['noshow', 'Absent'], ['cancelled', 'Annuler']],
  arrived: [['confirmed', 'Revenir à confirmée']],
  noshow: [['confirmed', 'Revenir à confirmée']],
  declined: [['confirmed', 'Confirmer finalement']],
  cancelled: [['confirmed', 'Rétablir']],
};

const clientMessage = (r) => {
  const what = `${formatDate(r.date)} à ${displayTime(r.time)} pour ${r.guests} personne${r.guests > 1 ? 's' : ''}`;
  if (r.status === 'confirmed') return `Bonjour ${r.name}, votre réservation du ${what} est confirmée (référence ${r.ref}). À bientôt !`;
  if (r.status === 'declined' || r.status === 'cancelled') return `Bonjour ${r.name}, nous ne pouvons malheureusement pas honorer votre réservation du ${what}. Souhaitez-vous un autre créneau ?`;
  return `Bonjour ${r.name}, au sujet de votre réservation du ${what} :`;
};
// Un numéro camerounais saisi sans indicatif reçoit le 237.
const intl = (phone) => { const d = phone.replace(/\D/g, '').replace(/^00/, ''); return /^[26]\d{8}$/.test(d) ? `237${d}` : d; };

function exportCsv(rows) {
  // L'apostrophe empêche un tableur d'exécuter une saisie comme une formule.
  const cell = (v) => { const s = String(v ?? ''); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
  const head = ['Référence', 'Date', 'Heure', 'Personnes', 'Nom', 'Téléphone', 'Email', 'Statut', 'Message', 'Note interne'];
  const lines = rows.map((r) => [r.ref, r.date, r.time, r.guests, r.name, r.phone, r.email, STATUSES[r.status], r.message, r.note]);
  const url = URL.createObjectURL(new Blob([`\ufeff${[head, ...lines].map((l) => l.map(cell).join(';')).join('\r\n')}`], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: 'reservations.csv' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Editor({ initial, onClose, onSaved }) {
  const call = useAdmin();
  const [form, setForm] = useState(initial);
  const [state, setState] = useState({ errors: {} });
  const field = (name) => ({ name, value: form[name] ?? '', error: state.errors[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  const submit = async (e) => {
    e.preventDefault(); setState({ errors: {}, busy: true });
    try { onSaved(await call(`/reservations${form.id ? `/${form.id}` : ''}`, { method: form.id ? 'PATCH' : 'POST', body: form })); } catch (err) { setState({ errors: err.errors, error: err.message }); }
  };
  return (
    <Dialog label={form.id ? 'Modifier la réservation' : 'Nouvelle réservation'} onClose={onClose} className="a-dialog">
      <form onSubmit={submit} noValidate>
        <h2>{form.id ? `Réservation ${form.ref}` : 'Nouvelle réservation'}</h2>
        <div className="a-three"><Field label="Date" type="date" {...field('date')} /><Field label="Heure" type="time" {...field('time')} /><Field label="Personnes" type="number" min="1" {...field('guests')} /></div>
        <div className="a-two"><Field label="Nom" {...field('name')} /><Field label="Téléphone" type="tel" {...field('phone')} /></div>
        <Field label="Email (facultatif)" type="email" {...field('email')} />
        <Field label="Demande du client (facultatif)" as="textarea" rows={2} {...field('message')} />
        {form.id && <Field label="Note interne (facultatif)" as="textarea" rows={2} help="Jamais montrée au client" {...field('note')} />}
        {state.error && <p className="a-error" role="alert">{state.error}</p>}
        <div className="a-actions"><button type="submit" className="a-btn" disabled={state.busy}>Enregistrer</button><button type="button" className="a-btn a-quiet" onClick={onClose}>Annuler</button></div>
      </form>
    </Dialog>
  );
}

export default function Reservations() {
  const call = useAdmin();
  const { notify, overview, refreshOverview } = useShell();
  const [params, setParams] = useSearchParams();
  const today = restaurantNow().date;
  const date = params.get('date') ?? '';
  const status = params.get('statut') ?? '';
  const past = params.get('passe') === '1';
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => { const id = setTimeout(() => setSearch(q.trim()), 250); return () => clearTimeout(id); }, [q]);
  const range = date ? { from: date, to: date } : past ? { to: addDays(today, -1) } : search ? {} : { from: today };
  const { data, error, reload } = useLoad(`/reservations?${new URLSearchParams({ ...range, status, q: search })}`);
  const create = () => ({ date: date || today, time: '19:00', guests: 2, name: '', phone: '', email: '', message: '' });
  const [editing, setEditing] = useState(() => (params.get('nouvelle') ? create() : null)); // lien depuis l'accueil
  const [removing, setRemoving] = useState(null);

  // Une nouvelle demande détectée par le menu recharge aussi la liste.
  useEffect(() => { reload(); }, [overview?.pending, reload]);
  const set = (patch) => setParams((p) => { for (const [k, v] of Object.entries(patch)) if (v) p.set(k, v); else p.delete(k); return p; }, { replace: true });

  const done = (r, text) => { notify(r?.warning ?? text, Boolean(r?.warning)); reload(); refreshOverview(); };
  const act = async (r, next) => { try { done(await call(`/reservations/${r.id}`, { method: 'PATCH', body: { status: next } }), `${r.name} : ${STATUSES[next].toLowerCase()}`); } catch (e) { notify(e.message, true); } };

  const days = Object.entries(Object.groupBy(data ?? [], (r) => r.date));
  if (past) days.reverse();
  return (
    <>
      <div className="a-head"><h1>Réservations</h1><div className="a-actions"><button type="button" className="a-btn a-quiet" disabled={!data?.length} onClick={() => exportCsv(data)}>Exporter</button><button type="button" className="a-btn" onClick={() => setEditing(create())}>Ajouter</button></div></div>
      <div className="a-filters">
        <div className="a-tabs" role="group" aria-label="Période">
          <button type="button" aria-pressed={!date && !past} onClick={() => set({ date: '', passe: '' })}>À venir</button>
          <button type="button" aria-pressed={date === today} onClick={() => set({ date: today, passe: '' })}>Aujourd'hui</button>
          <button type="button" aria-pressed={past && !date} onClick={() => set({ date: '', passe: '1' })}>Passées</button>
        </div>
        <Field label="Jour" type="date" value={date} onChange={(e) => set({ date: e.target.value, passe: '' })} />
        <Field label="Statut" as="select" value={status} onChange={(e) => set({ statut: e.target.value })}><option value="">Tous</option>{Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Field>
        <Field label="Rechercher" type="search" placeholder="Nom, téléphone, référence" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {!data ? <Loading error={error} reload={reload} /> : days.length === 0 && <p className="a-empty">Aucune réservation pour ces critères.</p>}
      {days.map(([day, list]) => {
        const active = list.filter((r) => OCCUPYING.includes(r.status));
        return (
          <section key={day} className="a-day">
            <h2>{day === today ? "Aujourd'hui, " : ''}{formatDate(day)} <span>{active.reduce((n, r) => n + r.guests, 0)} couverts</span></h2>
            <ul>{list.map((r) => {
              const wa = whatsappUrl(intl(r.phone), clientMessage(r));
              return (
                <li key={r.id} className={OCCUPYING.includes(r.status) ? '' : 'is-off'}>
                  <div className="a-when"><b>{displayTime(r.time)}</b><span>{r.guests} pers.</span></div>
                  <div className="a-who"><b>{r.name}</b> <span className={`a-status s-${r.status}`}>{STATUSES[r.status]}</span>
                    <p><a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`}>{r.phone}</a>{r.email && <> · <a href={`mailto:${r.email}`}>{r.email}</a></>} · {r.ref}{r.source === 'equipe' && " · saisie par l'équipe"}</p>
                    {r.message && <p className="a-quote">{r.message}</p>}{r.note && <p className="a-note">Note : {r.note}</p>}
                  </div>
                  <div className="a-actions">
                    {NEXT[r.status].map(([next, label], i) => <button key={next} type="button" className={`a-btn a-sm ${i === 0 && r.status !== 'arrived' ? '' : 'a-quiet'}`} onClick={() => act(r, next)}>{label}</button>)}
                    {wa && <a className="a-btn a-sm a-quiet" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>}
                    <button type="button" className="a-link" onClick={() => setEditing(r)} aria-label={`Modifier la réservation de ${r.name}`}>Modifier</button>
                    <button type="button" className="a-link" onClick={() => setRemoving(r)} aria-label={`Supprimer la réservation de ${r.name}`}>Supprimer</button>
                  </div>
                </li>
              );
            })}</ul>
          </section>
        );
      })}
      {editing && <Editor initial={editing} onClose={() => setEditing(null)} onSaved={(r) => { setEditing(null); done(r, 'Réservation enregistrée'); }} />}
      {removing && <Confirm title="Supprimer cette réservation ?" text={`La réservation de ${removing.name} et ses coordonnées seront effacées définitivement.`} action="Supprimer" onClose={() => setRemoving(null)} onConfirm={async () => { try { await call(`/reservations/${removing.id}`, { method: 'DELETE' }); done(null, 'Réservation supprimée'); } catch (e) { notify(e.message, true); } setRemoving(null); }} />}
    </>
  );
}
