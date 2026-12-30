import { Link } from 'react-router-dom';
import { useSite, useTitle } from './context';

export default function About() {
  const { content: c, timeline, values } = useSite();
  useTitle('Notre histoire');
  return (
    <>
      <header className="about-head theme-chili">
        <div><h1>{c.aboutTitle}</h1><p>{c.aboutLead}</p></div>
        {c.aboutImage && <img src={c.aboutImage} alt="" fetchPriority="high" />}
      </header>
      <div className="wax" aria-hidden="true" />
      <section className="wrap section story">
        <div className="prose">{c.aboutBody.split(/\n\s*\n/).filter(Boolean).map((p) => <p key={p}>{p}</p>)}</div>
        <figure>
          {c.chefImage && <img src={c.chefImage} alt="" loading="lazy" />}
          <figcaption><h2>{c.chefTitle}</h2><p>{c.chefText}</p></figcaption>
        </figure>
      </section>
      {timeline.length > 0 && (
        <section className="timeline theme-leaf"><div className="wrap">
          <h2>Les grandes étapes</h2>
          <ol>{timeline.map((t) => <li key={t.id}><strong>{t.year}</strong><div><h3>{t.title}</h3><p>{t.desc}</p></div></li>)}</ol>
        </div></section>
      )}
      {values.length > 0 && (
        <section className="wrap section">
          <h2>Ce à quoi nous tenons</h2>
          <ul className="values">{values.map((v) => <li key={v.id}><h3>{v.title}</h3><p>{v.desc}</p></li>)}</ul>
          <Link to="/menu" className="btn">Découvrir la carte</Link>
        </section>
      )}
    </>
  );
}
