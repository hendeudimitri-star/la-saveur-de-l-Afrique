import { Link } from 'react-router-dom';
import { displayTime, formatDate } from '../../shared/booking';
import { STATUSES } from '../../shared/schema';
import { useSession, useShell } from './hooks';

export default function Overview() {
  const { user } = useSession();
  const { overview: o } = useShell();
  if (!o) return <p role="status">Chargement…</p>;
  const [day] = o.week;
  const max = Math.max(1, ...o.week.map((d) => d.guests));
  return (
    <>
      <div className="a-head"><h1>Bonjour {user.name}</h1><Link className="a-btn" to="/reservations?nouvelle=1">Ajouter une réservation</Link></div>
      <div className="a-today">
        <p><strong>{day.guests}</strong> {day.guests > 1 ? 'couverts attendus' : 'couvert attendu'} aujourd'hui, en {day.bookings} {day.bookings > 1 ? 'réservations' : 'réservation'}</p>
        <Link to="/reservations?statut=pending" className={o.pending ? 'is-hot' : ''}><strong>{o.pending}</strong> à confirmer</Link>
        <Link to="/messages" className={o.unread ? 'is-hot' : ''}><strong>{o.unread}</strong> {o.unread > 1 ? 'messages non lus' : 'message non lu'}</Link>
      </div>
      <div className="a-cols">
        <section>
          <h2>Prochaines tables</h2>
          {o.upcoming.length === 0 && <p>Aucune réservation à venir. Les demandes faites sur le site apparaîtront ici.</p>}
          <ul className="a-rows">{o.upcoming.map((r) => (
            <li key={r.id}><Link to={`/reservations?date=${r.date}`}><span><b>{displayTime(r.time)}</b> {r.date === o.today ? "aujourd'hui" : formatDate(r.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span><span>{r.name}, {r.guests} pers.</span><span className={`a-status s-${r.status}`}>{STATUSES[r.status]}</span></Link></li>
          ))}</ul>
        </section>
        <section>
          <h2>Couverts sur 7 jours</h2>
          <ol className="a-week">{o.week.map((d) => (
            <li key={d.date}><Link to={`/reservations?date=${d.date}`}><span>{formatDate(d.date, { weekday: 'short', day: 'numeric' })}</span><i><i style={{ width: `${(d.guests / max) * 100}%` }} /></i><b>{d.guests}</b></Link></li>
          ))}</ol>
          <h2>Plats épuisés</h2>
          {o.soldOut.length ? <p>{o.soldOut.map((d) => d.name).join(', ')}. <Link to="/contenu/dishes" className="a-link">Modifier</Link></p> : <p>Toute la carte est disponible.</p>}
        </section>
      </div>
    </>
  );
}
