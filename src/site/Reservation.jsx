import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import Field from '../Field';
import { addDays, closureFor, displayTime, formatDate, getTimeSlots, hoursFor, restaurantNow, toMinutes } from '../../shared/booking';
import { whatsappUrl } from '../../shared/format';
import { useSite, useTitle } from './context';
import { ContactLines } from './Shell';

const people = (n) => `${n} ${n > 1 ? 'personnes' : 'personne'}`;

function calendarFile(r, settings, stay) {
  const at = (min) => { const d = new Date(`${r.date}T00:00:00Z`); d.setUTCMinutes(min); return d.toISOString().replace(/[-:]|\.\d+/g, '').replace('Z', ''); };
  const esc = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
  const start = toMinutes(r.time);
  // Yaoundé est à UTC+1 toute l'année.
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Restaurant//Reservation//FR', 'BEGIN:VEVENT', `UID:${r.ref}@reservation`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${at(start - 60)}Z`, `DTEND:${at(start - 60 + stay)}Z`, `SUMMARY:${esc(settings.name)}`, `LOCATION:${esc(`${settings.street}, ${settings.city}`)}`, `DESCRIPTION:Réservation ${r.ref}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(text)}`;
}

function Done({ booked, onReset }) {
  const { settings, booking } = useSite();
  const ref = useRef(null);
  useEffect(() => { ref.current.focus(); window.scrollTo(0, 0); }, []);
  const confirmed = booked.status === 'confirmed';
  const wa = whatsappUrl(settings.whatsapp, `Bonjour, je vous contacte au sujet de ma réservation ${booked.ref} (${booked.name}), le ${formatDate(booked.date)} à ${displayTime(booked.time)}.`);
  return (
    <section className="done theme-leaf">
      <h1 ref={ref} tabIndex={-1}>{confirmed ? 'Votre table est réservée' : 'Demande bien reçue'}</h1>
      <p>{confirmed ? 'Nous vous attendons avec plaisir.' : `Le restaurant doit encore la valider. Nous vous contacterons au ${booked.phone}.`}</p>
      <dl className="ticket">
        <div><dt>Date</dt><dd>{formatDate(booked.date)}</dd></div>
        <div><dt>Heure</dt><dd>{displayTime(booked.time)}</dd></div>
        <div><dt>Table</dt><dd>{people(booked.guests)}</dd></div>
        <div><dt>Référence</dt><dd>{booked.ref}</dd></div>
      </dl>
      <div className="actions">
        <a className="btn" download="reservation.ics" href={calendarFile(booked, settings, booking.stay)}>Ajouter à mon agenda</a>
        {wa && <a className="btn btn-line" href={wa} target="_blank" rel="noopener noreferrer">Nous écrire sur WhatsApp</a>}
        <button type="button" className="btn btn-line" onClick={onReset}>Nouvelle réservation</button>
      </div>
    </section>
  );
}

export default function Reservation() {
  const { booking, content, settings } = useSite();
  useTitle('Réserver une table');
  const [params] = useSearchParams();
  const today = restaurantNow().date;
  const last = addDays(today, booking.maxDays);
  const strip = Array.from({ length: Math.min(14, booking.maxDays + 1) }, (_, i) => addDays(today, i));
  const [form, setForm] = useState(() => {
    const date = params.get('date') ?? '';
    const guests = Number(params.get('guests'));
    return {
      guests: guests >= 1 && guests <= booking.maxGuests ? guests : Math.min(2, booking.maxGuests),
      date: getTimeSlots(booking, date).length ? date : strip.find((d) => getTimeSlots(booking, d).length) ?? '',
      time: params.get('time') ?? '', name: '', phone: '', email: '', message: '', website: '',
    };
  });
  const [slots, setSlots] = useState(null);
  const [slotError, setSlotError] = useState('');
  const [reload, setReload] = useState(0);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState(null);
  const slotsRef = useRef(null);

  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors((e) => ({ ...e, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) }));
  };

  useEffect(() => {
    if (!form.date) { setSlots([]); return undefined; }
    let live = true;
    setSlots(null); setSlotError('');
    api(`/availability?date=${form.date}&guests=${form.guests}`).then((list) => {
      if (!live) return;
      setSlots(list);
      setForm((f) => (list.some((s) => s.time === f.time && s.free) ? f : { ...f, time: '' }));
    }, (e) => { if (live) { setSlots([]); setSlotError(e.message); } });
    return () => { live = false; };
  }, [form.date, form.guests, reload]);

  if (booked) return <Done booked={booked} onReset={() => { setBooked(null); set({ time: '', message: '' }); setReload((n) => n + 1); }} />;

  if (!booking.enabled) {
    return <><header className="page-head theme-leaf"><h1>Réserver une table</h1><p>Les réservations en ligne sont suspendues. Contactez-nous directement.</p></header><div className="wrap section"><ContactLines /></div></>;
  }

  const submit = async (e) => {
    e.preventDefault();
    const el = e.currentTarget;
    if (!form.time) { setErrors({ time: 'Choisissez une heure' }); slotsRef.current?.focus(); return; }
    setBusy(true); setError(''); setErrors({});
    try {
      setBooked(await api('/reservations', { method: 'POST', body: form }));
    } catch (err) {
      setErrors(err.errors); setError(err.message);
      if (err.errors.time) { setReload((n) => n + 1); slotsRef.current?.focus(); } else el.elements[Object.keys(err.errors)[0]]?.focus?.();
    } finally { setBusy(false); }
  };

  const field = (name) => ({ name, value: form[name], error: errors[name], onChange: (e) => set({ [name]: e.target.value }) });
  const closure = form.date && closureFor(booking, form.date);
  const parts = [['Déjeuner', (s) => toMinutes(s.time) < 960], ['Dîner', (s) => toMinutes(s.time) >= 960]];

  return (
    <>
      <header className="page-head theme-leaf"><h1>Réserver une table</h1><p>{content.bookingIntro}</p></header>
      <form className="wrap booking" noValidate onSubmit={submit}>
        <div className="booking-steps">
          <fieldset>
            <legend>Combien serez-vous&nbsp;?</legend>
            <div className="pills">
              {Array.from({ length: booking.maxGuests }, (_, i) => i + 1).map((n) => (
                <label key={n}><input type="radio" name="guests" checked={form.guests === n} onChange={() => set({ guests: n })} /><span aria-hidden="true">{n}</span><span className="sr">{people(n)}</span></label>
              ))}
            </div>
            {settings.phone && <p className="field-help">Plus de {booking.maxGuests}&nbsp;? Appelez-nous au {settings.phone}.</p>}
          </fieldset>
          <fieldset>
            <legend>Quel jour&nbsp;?</legend>
            <div className="days">
              {strip.map((d) => {
                const off = !hoursFor(booking, d) || !getTimeSlots(booking, d).length;
                return (
                  <label key={d}>
                    <input type="radio" name="day" checked={form.date === d} disabled={off} onChange={() => set({ date: d })} />
                    <span><small>{formatDate(d, { weekday: 'short' })}</small><b>{Number(d.slice(8))}</b><small>{off ? 'Fermé' : formatDate(d, { month: 'short' })}</small></span>
                  </label>
                );
              })}
            </div>
            <Field label="Ou une autre date" type="date" min={today} max={last} name="date" value={form.date} error={errors.date} onChange={(e) => set({ date: e.target.value })} />
          </fieldset>
          <fieldset ref={slotsRef} tabIndex={-1} aria-describedby={errors.time ? 'time-error' : undefined}>
            <legend>À quelle heure&nbsp;?</legend>
            {slots === null && <p role="status">Recherche des tables libres…</p>}
            {slotError && <p className="form-error" role="alert">{slotError} <button type="button" className="link" onClick={() => setReload((n) => n + 1)}>Réessayer</button></p>}
            {slots?.length === 0 && !slotError && <p role="status">{closure ? `Fermé ce jour-là${closure.label ? ` : ${closure.label}` : ''}.` : "Aucun créneau ce jour-là."} Choisissez une autre date.</p>}
            {slots?.length > 0 && parts.map(([label, test]) => {
              const list = slots.filter(test);
              return list.length > 0 && (
                <div key={label} className="slot-group">
                  <p className="label">{label}</p>
                  <div className="pills">
                    {list.map((s) => <label key={s.time}><input type="radio" name="time" disabled={!s.free} checked={form.time === s.time} onChange={() => set({ time: s.time })} /><span>{displayTime(s.time)}{!s.free && <span className="sr"> complet</span>}</span></label>)}
                  </div>
                </div>
              );
            })}
            {errors.time && <p id="time-error" className="field-error" role="alert">{errors.time}</p>}
          </fieldset>
          <fieldset>
            <legend>Vos coordonnées</legend>
            <div className="two">
              <Field label="Nom complet" autoComplete="name" {...field('name')} />
              <Field label="Téléphone" type="tel" autoComplete="tel" placeholder="+237 6XX XXX XXX" {...field('phone')} />
            </div>
            <Field label="Email (facultatif)" type="email" autoComplete="email" {...field('email')} />
            <Field label="Allergies, occasion particulière… (facultatif)" as="textarea" rows={3} {...field('message')} />
            <input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={form.website} onChange={(e) => set({ website: e.target.value })} />
          </fieldset>
        </div>
        <aside className="booking-sum">
          <h2>Votre table</h2>
          <dl className="ticket">
            <div><dt>Table</dt><dd>{people(form.guests)}</dd></div>
            <div><dt>Date</dt><dd>{form.date ? formatDate(form.date, { weekday: 'long', day: 'numeric', month: 'long' }) : 'À choisir'}</dd></div>
            <div><dt>Heure</dt><dd>{form.time ? displayTime(form.time) : 'À choisir'}</dd></div>
          </dl>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="btn" disabled={busy}>{busy ? 'Envoi…' : booking.autoConfirm ? 'Réserver cette table' : 'Envoyer la demande'}</button>
          <p className="field-help">Vos coordonnées servent uniquement à gérer votre réservation.</p>
        </aside>
      </form>
    </>
  );
}
