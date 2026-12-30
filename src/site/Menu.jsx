import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { dishLabels, price, thumb } from '../../shared/format';
import { TAGS } from '../../shared/schema';
import { useSite, useTitle } from './context';
import DishDialog from './DishDialog';

const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Menu() {
  const { content: c, categories, dishes, formulas } = useSite();
  useTitle('La carte');
  const { hash } = useLocation();
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('');
  const [open, setOpen] = useState(null);
  const [active, setActive] = useState(null);
  const railRef = useRef(null);
  const search = useDeferredValue(plain(query.trim()));
  const tags = TAGS.filter((t) => dishes.some((d) => d.tags.includes(t.value)));

  const groups = useMemo(() => categories.map((cat) => ({
    ...cat,
    dishes: dishes.filter((d) => d.category === String(cat.id) && (!tag || d.tags.includes(tag)) && (!search || plain(`${d.name} ${d.description}`).includes(search))),
  })).filter((g) => g.dishes.length), [categories, dishes, search, tag]);

  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);

  // Rubrique en cours de lecture, mise en évidence dans la barre.
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
    }, { rootMargin: '-25% 0px -65% 0px' });
    document.querySelectorAll('.menu-group').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [groups]);
  useEffect(() => {
    const rail = railRef.current;
    const link = active && rail?.querySelector(`[href="#${active}"]`);
    if (link) rail.scrollTo({ left: link.offsetLeft - rail.clientWidth / 2 + link.clientWidth / 2 });
  }, [active]);

  return (
    <>
      <header className="page-head theme-leaf"><h1>La carte</h1><p>{c.menuIntro}</p></header>
      <div className="menu-tools">
        <nav ref={railRef} className="rail" aria-label="Rubriques de la carte">
          {groups.map((g) => <a key={g.id} href={`#cat-${g.id}`} aria-current={active === `cat-${g.id}` ? 'true' : undefined}>{g.name}</a>)}
        </nav>
      </div>
      <div className="wrap menu">
        <div className="menu-filter" role="search">
          <label className="sr" htmlFor="menu-search">Rechercher un plat</label>
          <input id="menu-search" type="search" placeholder="Rechercher un plat, un ingrédient" value={query} onChange={(e) => setQuery(e.target.value)} />
          {tags.map((t) => <button key={t.value} type="button" className="chip" aria-pressed={tag === t.value} onClick={() => setTag(tag === t.value ? '' : t.value)}>{t.label}</button>)}
        </div>
        <p className="sr" role="status">{search || tag ? `${groups.reduce((n, g) => n + g.dishes.length, 0)} plats trouvés` : ''}</p>
        {!groups.length && (
          <div className="empty"><h2>Aucun plat ne correspond</h2><button type="button" className="link" onClick={() => { setQuery(''); setTag(''); }}>Afficher toute la carte</button></div>
        )}
        {groups.map((g) => (
          <section key={g.id} id={`cat-${g.id}`} className="menu-group">
            <div className="menu-title"><h2>{g.name}</h2>{g.intro && <p>{g.intro}</p>}</div>
            <ul>
              {g.dishes.map((d) => (
                <li key={d.id}>
                  <button type="button" className={`dish ${d.available ? '' : 'is-out'}`} aria-haspopup="dialog" onClick={() => setOpen(d)}>
                    {d.image && <img src={thumb(d.image)} alt="" loading="lazy" width="112" height="112" />}
                    <span className="dish-text">
                      <strong>{d.name}</strong>
                      <span className="dish-desc">{d.description}</span>
                      <span className="dish-meta">
                        <span className="dish-price">{price(d)}</span>
                        {!d.available && <span className="sold">Épuisé</span>}
                        {dishLabels(d).slice(0, 2).map((t) => <span key={t}>{t}</span>)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {formulas.length > 0 && !search && !tag && (
        <section className="formulas theme-plantain">
          <div className="wrap">
            <div><h2>{c.formulasTitle}</h2><p>{c.formulasText}</p><Link to="/reservation" className="btn">Réserver une table</Link></div>
            <ul>{formulas.map((f) => (
              <li key={f.id}><h3>{f.name}</h3>{f.services && <p>{f.services} services</p>}<p className="formula-price">{price(f)}</p>{f.description && <p>{f.description}</p>}</li>
            ))}</ul>
          </div>
        </section>
      )}
      {open && <DishDialog dish={open} onClose={() => setOpen(null)} />}
    </>
  );
}
