import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { addDays, displayTime, formatDate, getTimeSlots, restaurantNow } from '../../shared/booking';
import { price, thumb } from '../../shared/format';
import { useSite, useTitle } from './context';
import { ContactLines, Hours } from './Shell';
import DishDialog from './DishDialog';

const THEMES = ['plantain', 'leaf', 'chili'];

function Hero() {
  const { content, dishes } = useSite();
  const plates = dishes.filter((d) => d.featured && d.image).slice(0, 6);
  const [index, setIndex] = useState(0);
  const dish = plates[index];
  return (
    <section className={`hero theme-${THEMES[index % THEMES.length]}`}>
      <div className="hero-text">
        <h1>{content.heroTitle}</h1>
        <p>{content.heroText}</p>
        <div className="actions">
          <Link to="/reservation" className="btn">Réserver une table</Link>
          <Link to="/menu" className="btn btn-line">Voir la carte</Link>
        </div>
      </div>
      {dish && (
        <>
          <div className="plate" key={dish.id}><img src={dish.image} alt={dish.name} fetchPriority="high" /></div>
          <div className="hero-dish">
            <p aria-live="polite"><strong>{dish.name}</strong><span>{price(dish)}</span></p>
            {plates.length > 1 && (
              <div className="plate-picker" role="group" aria-label="Choisir un plat à découvrir">
                {plates.map((p, i) => (
                  <button key={p.id} type="button" aria-pressed={i === index} aria-label={p.name} onClick={() => setIndex(i)}>
                    <img src={thumb(p.image)} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function QuickBooking() {
  const { booking } = useSite();
  const navigate = useNavigate();
  const today = restaurantNow().date;
  const days = Array.from({ length: Math.min(booking.maxDays + 1, 31) }, (_, i) => addDays(today, i)).filter((d) => getTimeSlots(booking, d).length);
  const [form, setForm] = useState({ guests: Math.min(2, booking.maxGuests), date: days[0] ?? '', time: '' });
  if (!booking.enabled || !days.length) return null;
  const slots = getTimeSlots(booking, form.date);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value, ...(key === 'date' ? { time: '' } : {}) });
  return (
    <form className="quick" onSubmit={(e) => { e.preventDefault(); navigate(`/reservation?${new URLSearchParams(form)}`); }}>
      <h2>Une table&nbsp;?</h2>
      <label>Personnes
        <select value={form.guests} onChange={set('guests')}>{Array.from({ length: booking.maxGuests }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>
      </label>
      <label>Jour
        <select value={form.date} onChange={set('date')}>{days.map((d) => <option key={d} value={d}>{d === today ? "Aujourd'hui" : formatDate(d, { weekday: 'short', day: 'numeric', month: 'long' })}</option>)}</select>
      </label>
      <label>Heure
        <select value={form.time} onChange={set('time')}><option value="">Peu importe</option>{slots.map((s) => <option key={s} value={s}>{displayTime(s)}</option>)}</select>
      </label>
      <button type="submit" className="btn">Vérifier</button>
    </form>
  );
}

export default function Home() {
  const { content: c, dishes, categories, testimonials, gallery } = useSite();
  useTitle('Restaurant africain à Yaoundé');
  const [open, setOpen] = useState(null);
  const featured = dishes.filter((d) => d.featured);
  // Un plat illustré de chaque catégorie, sans répéter ceux de l'affiche.
  const tour = categories.map((cat) => {
    const list = dishes.filter((d) => d.category === String(cat.id));
    return { cat, count: list.length, dish: list.find((d) => d.image && d.available && !featured.includes(d)) ?? list.find((d) => d.image) };
  }).filter((t) => t.dish);

  return (
    <>
      <Hero />
      <div className="wax" aria-hidden="true" />
      <QuickBooking />

      <section className="intro">
        {c.introImage && <img src={c.introImage} alt="" loading="lazy" />}
        <div>
          <h2>{c.introTitle}</h2>
          <p>{c.introText}</p>
          <Link to="/about" className="link">Lire notre histoire</Link>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head"><h2>Parcourez la carte</h2><Link to="/menu" className="link">Voir tous les plats</Link></div>
        <ul className="tour">
          {tour.map(({ cat, count, dish }) => (
            <li key={cat.id}>
              <Link to={`/menu#cat-${cat.id}`}>
                <img src={dish.image} alt="" loading="lazy" />
                <strong>{cat.name}</strong><span>{count} {count > 1 ? 'choix' : 'plat'}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {featured.length > 0 && (
        <section className="signatures">
          <div className="wrap">
            <h2>Les plats que l'on vient chercher</h2>
            <ul>
              {featured.map((d) => (
                <li key={d.id}>
                  <button type="button" onClick={() => setOpen(d)} aria-haspopup="dialog">
                    {d.image && <img src={thumb(d.image)} alt="" loading="lazy" />}
                    <span className="sig-name">{d.name}</span>
                    <span className="sig-price">{price(d)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="room">
        {c.roomImage && <img src={c.roomImage} alt="La salle du restaurant" loading="lazy" />}
        <div>
          <h2>{c.roomTitle}</h2>
          <p>{c.roomText}</p>
          {gallery.length > 0 && <Link to="/gallery" className="link">Voir la galerie</Link>}
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="reviews">
          <div className="wrap">
            <h2>Ce qu'en disent nos clients</h2>
            <ul>
              {testimonials.slice(0, 4).map((t) => (
                <li key={t.id}>
                  <blockquote>{t.content}</blockquote>
                  <p>{t.image && <img src={t.image} alt="" loading="lazy" width="44" height="44" />}<span><strong>{t.name}</strong>{t.role && <><br />{t.role}</>}<span className="sr">, note {t.rating} sur 5</span></span></p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="wrap section visit">
        <h2>Venez comme vous êtes</h2>
        <ContactLines />
        <Hours />
        <Link to="/reservation" className="btn">Réserver une table</Link>
      </section>
      {open && <DishDialog dish={open} onClose={() => setOpen(null)} />}
    </>
  );
}
