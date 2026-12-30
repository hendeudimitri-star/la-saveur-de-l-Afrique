import { useEffect, useState } from 'react';
import Dialog from '../Dialog';
import { thumb } from '../../shared/format';
import { useSite, useTitle } from './context';

export default function Gallery() {
  const { content: c, gallery } = useSite();
  useTitle('Galerie');
  const [filter, setFilter] = useState('');
  const [index, setIndex] = useState(null);
  const categories = [...new Set(gallery.map((g) => g.category))];
  const images = filter ? gallery.filter((g) => g.category === filter) : gallery;
  const move = (n) => setIndex((i) => (i + n + images.length) % images.length);
  const image = index === null ? null : images[index];

  useEffect(() => { // précharge la photo suivante
    if (index !== null) new Image().src = images[(index + 1) % images.length].image;
  }, [index, images]);

  return (
    <>
      <header className="page-head theme-plantain"><h1>Galerie</h1><p>{c.galleryIntro}</p></header>
      <div className="wrap section">
        <div className="menu-filter" role="group" aria-label="Filtrer les photos">
          {['', ...categories].map((cat) => <button key={cat} type="button" className="chip" aria-pressed={filter === cat} onClick={() => setFilter(cat)}>{cat || 'Toutes'}</button>)}
        </div>
        <ul className="mosaic">
          {images.map((g, i) => (
            <li key={g.id}><button type="button" aria-haspopup="dialog" onClick={() => setIndex(i)}><img src={thumb(g.image)} alt={g.alt} loading="lazy" /></button></li>
          ))}
        </ul>
      </div>
      {image && (
        <Dialog label={image.alt} onClose={() => setIndex(null)} className="viewer" onKeyDown={(e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); }}>
          <img src={image.image} alt={image.alt} />
          <div className="viewer-bar">
            <button type="button" onClick={() => move(-1)}>Précédente</button>
            <p aria-live="polite">{image.alt}<span>{index + 1} / {images.length}</span></p>
            <button type="button" onClick={() => move(1)}>Suivante</button>
            <button type="button" onClick={() => setIndex(null)}>Fermer</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
