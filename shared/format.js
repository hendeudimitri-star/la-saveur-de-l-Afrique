import { TAGS } from './schema.js';

const nf = new Intl.NumberFormat('fr-FR');
export const money = (n) => nf.format(n).replace(/\u202f/g, '\u00a0');
export const price = (d) => `${money(d.price)}${d.priceMax ? `\u00a0–\u00a0${money(d.priceMax)}` : ''}\u00a0FCFA`;

/** Vignette d'une image : /photo/x.webp -> /photo/thumbs/x.webp */
export const thumb = (src) => (src && /^\/(photo|uploads)\/[^/]+\.webp$/.test(src) ? src.replace(/\/([^/]+)$/, '/thumbs/$1') : src);

export const whatsappUrl = (number, text = '') => {
  const digits = (number || '').replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}` : null;
};

/** Étiquette du plat suivie de ses régimes, sans doublon. */
export const dishLabels = (d) => [...new Set([d.badge, ...TAGS.filter((t) => d.tags.includes(t.value)).map((t) => t.label)])].filter(Boolean);

/** Espaces insécables avant la ponctuation double française. */
export const typo = (v) => (typeof v === 'string' ? v.replace(/ ([?!:;»])/g, '\u00a0$1') : Array.isArray(v) ? v.map(typo) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typo(x)])) : v);
