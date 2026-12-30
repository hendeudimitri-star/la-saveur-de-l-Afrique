
import { typo } from '../shared/format.js';

const PAGES = {
  '/': ['Restaurant africain à Yaoundé'],
  '/menu': ['La carte', 'menuIntro'],
  '/about': ['Notre histoire', 'aboutLead'],
  '/gallery': ['Galerie', 'galleryIntro'],
  '/reservation': ['Réserver une table', 'bookingIntro'],
  '/contact': ['Contact', 'contactIntro'],
};
export const PUBLIC_PATHS = Object.keys(PAGES);

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const json = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

export function publicSite(store) {
  const visible = (type) => store.items(type).filter((i) => i.published).map(({ published: _p, ...i }) => i);
  return typo({
    settings: store.getDoc('settings'), booking: store.getDoc('booking'), content: store.getDoc('content'),
    categories: store.items('categories'), dishes: visible('dishes'), formulas: visible('formulas'),
    gallery: visible('gallery'), testimonials: visible('testimonials'), timeline: visible('timeline'), values: visible('values'),
  });
}

function structuredData({ settings: s, booking }, origin) {
  return {
    '@context': 'https://schema.org', '@type': 'Restaurant', name: s.name, url: origin, image: `${origin}/og-image.jpg`,
    telephone: s.phone, email: s.email, servesCuisine: ['Africaine', 'Camerounaise'], menu: `${origin}/menu`,
    acceptsReservations: booking.enabled,
    address: { '@type': 'PostalAddress', streetAddress: s.street, addressLocality: s.city, addressCountry: 'CM' },
    openingHoursSpecification: booking.hours.map((h, i) => ({ ...h, i })).filter((h) => !h.closed).map((h) => ({
      '@type': 'OpeningHoursSpecification', dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][h.i], opens: h.open, closes: h.close,
    })),
    sameAs: [s.facebook, s.instagram, s.tiktok, s.twitter].filter(Boolean),
  };
}

/** Insère titre, métadonnées et données du site dans index.html. */
export function renderPage(template, store, pathname, origin) {
  const route = pathname.replace(/\/+$/, '') || '/';
  if (/^\/admin(\/|$)/.test(route)) {
    return { status: 200, html: template.replace('<!--head-->', () => '<title>Back-office</title><meta name="robots" content="noindex" />') };
  }
  const site = publicSite(store);
  const page = Object.hasOwn(PAGES, route) ? PAGES[route] : null;
  const title = `${page ? page[0] : 'Page introuvable'} | ${site.settings.name}`;
  const description = (page?.[1] && site.content[page[1]]) || site.settings.seoDescription;
  const hero = route === '/' && site.dishes.find((d) => d.featured && d.image);
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    page ? `<link rel="canonical" href="${esc(origin + (route === '/' ? '/' : route))}" />` : '<meta name="robots" content="noindex" />',
    `<meta property="og:type" content="website" /><meta property="og:locale" content="fr_FR" />`,
    `<meta property="og:title" content="${esc(title)}" /><meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${esc(`${origin}/og-image.jpg`)}" /><meta name="twitter:card" content="summary_large_image" />`,
    hero ? `<link rel="preload" as="image" href="${esc(hero.image)}" />` : '',
    `<script type="application/ld+json">${json(structuredData(site, origin))}</script>`,
    `<script type="application/json" id="site-data">${json(site)}</script>`,
  ].join('\n    ');
  return { status: page ? 200 : 404, html: template.replace('<!--head-->', () => head) };
}

