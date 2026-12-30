import { useEffect, useState } from 'react';
import { TIME_ZONE } from '../../shared/booking';
import { useAdmin, useLoad, useShell } from './hooks';
import { Confirm, Loading } from './ui';

const when = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short', timeZone: TIME_ZONE });

export default function Messages() {
  const call = useAdmin();
  const { notify, overview, refreshOverview } = useShell();
  const { data, error, reload } = useLoad('/messages');
  const [removing, setRemoving] = useState(null);
  useEffect(() => { reload(); }, [overview?.unread, reload]);
  const run = async (fn) => { try { await fn(); } catch (e) { notify(e.message, true); } reload(); refreshOverview(); };
  const mark = (m, read) => run(() => call(`/messages/${m.id}`, { method: 'PATCH', body: { read } }));
  return (
    <>
      <div className="a-head"><h1>Messages</h1></div>
      {!data ? <Loading error={error} reload={reload} /> : data.length === 0 && <p className="a-empty">Aucun message. Ceux du formulaire de contact arriveront ici.</p>}
      <ul className="a-messages">{data?.map((m) => (
        <li key={m.id} className={m.read ? '' : 'is-new'}>
          <h2>{m.subject}{!m.read && <span className="a-status s-pending">Nouveau</span>}</h2>
          <p className="a-from">{m.name}, <a href={`mailto:${m.email}`}>{m.email}</a>, {when.format(new Date(m.created_at))}</p>
          <p className="a-body">{m.message}</p>
          <div className="a-actions">
            <a className="a-btn a-sm" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} onClick={() => !m.read && mark(m, true)}>Répondre par email</a>
            <button type="button" className="a-btn a-sm a-quiet" onClick={() => mark(m, !m.read)}>{m.read ? 'Marquer non lu' : 'Marquer lu'}</button>
            <button type="button" className="a-link" onClick={() => setRemoving(m)}>Supprimer</button>
          </div>
        </li>
      ))}</ul>
      {removing && <Confirm title="Supprimer ce message ?" text={`Le message de ${removing.name} sera effacé définitivement.`} action="Supprimer" onClose={() => setRemoving(null)} onConfirm={() => { run(() => call(`/messages/${removing.id}`, { method: 'DELETE' })); setRemoving(null); }} />}
    </>
  );
}
