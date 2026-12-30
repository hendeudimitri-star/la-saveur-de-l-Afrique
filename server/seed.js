// Contenu de départ, copié dans la base au tout premier lancement seulement.
// Ensuite, tout se modifie depuis le back-office.
import { categories } from './seed-data/menu.js';
import { galleryImages } from './seed-data/gallery.js';
import { testimonials } from './seed-data/testimonials.js';

const full = (src) => src.replace('/thumbs/', '/');
const FEATURED = [12, 17, 20, 23, 25];
const VEGETARIAN = [6, 16];
const SEA = [3, 4, 11, 13, 17, 21];

export function seed(store) {
  store.setDoc('settings', {
    name: "La Saveur de l'Afrique",
    phone: '+237 123 456 789', whatsapp: '', email: 'contact@lasaveurdelafrique.com',
    street: '123 Boulevard de la République', city: 'Yaoundé, Cameroun', mapsUrl: '',
    facebook: '', instagram: '', tiktok: '', twitter: '',
    announcementActive: false, announcement: '',
    seoDescription: "Restaurant de cuisine africaine à Yaoundé : poulet DG, eru, koki, poisson braisé. Consultez la carte et réservez votre table en ligne.",
  });
  const day = (open, close) => ({ open, close, closed: false });
  store.setDoc('booking', {
    enabled: true, autoConfirm: false, capacity: 40, maxGuests: 10, stay: 120, interval: 30, lastMargin: 60, maxDays: 60,
    hours: [day('12:00', '21:00'), ...Array(4).fill(day('11:30', '22:30')), ...Array(2).fill(day('11:30', '23:30'))],
    closures: [],
  });
  store.setDoc('content', {
    heroTitle: "Toute l'Afrique passe à table",
    heroText: 'Une cuisine traditionnelle, mijotée et braisée comme à la maison, servie à Yaoundé.',
    introTitle: 'Une cuisine qui raconte une histoire',
    introText: "Notre chef puise dans les traditions culinaires africaines : des ingrédients frais choisis avec soin, des épices d'ici et un savoir-faire transmis de génération en génération.",
    introImage: '/photo/image-section/image-section-notre-histoire.webp',
    roomTitle: 'Des tables habillées de wax',
    roomText: "Un cadre élégant et chaleureux, pour un déjeuner entre collègues comme pour un dîner en famille.",
    roomImage: '/photo/g4.webp',
    aboutTitle: "L'histoire d'une passion pour la cuisine africaine",
    aboutLead: "La Saveur de l'Afrique est née d'une passion profonde pour la gastronomie africaine.",
    aboutBody: "Notre fondateur, le Chef Paul Biya Mengué, a grandi dans les collines de l'Ouest du Cameroun, bercé par les arômes des épices et des plats mijotés par sa grand-mère.\n\nAprès des années de formation en Europe et en Afrique, il est revenu à ses racines avec une mission claire : sublimer la cuisine africaine et la faire rayonner.\n\nChaque plat allie techniques modernes et recettes ancestrales. Nous travaillons main dans la main avec des producteurs locaux.",
    aboutImage: '/photo/banner/banner-hero-section-a-propos.webp',
    chefTitle: 'Une vision, un talent, une signature',
    chefText: 'Le Chef Paul Biya Mengué met tout son savoir-faire au service de la cuisine africaine. Il revisite les classiques avec audace et respect.',
    chefImage: '/photo/Behind-the-Scenes.webp',
    menuIntro: 'Des plats traditionnels préparés chaque jour, à partager ou à garder pour soi.',
    formulasTitle: 'Menus dégustation',
    formulasText: "Un voyage à travers les régions d'Afrique, en 5 ou 7 services, conçu par notre chef.",
    galleryIntro: 'Nos assiettes, notre salle et les gestes de la cuisine.',
    bookingIntro: 'Choisissez votre date et votre heure, nous nous occupons du reste.',
    contactIntro: 'Une question, un événement à organiser ? Écrivez-nous.',
  });

  for (const c of categories) {
    const category = store.addItem('categories', { name: c.name, intro: '' });
    for (const d of c.items) {
      const [min, max] = d.price.replace('FCFA', '').split('-').map((p) => Number(p.replace(/\D/g, '')));
      store.addItem('dishes', {
        name: d.name, category: String(category), description: d.description, price: min, priceMax: max || null,
        image: full(d.image), badge: d.badge ?? '',
        tags: [VEGETARIAN.includes(d.id) && 'vegetarien', SEA.includes(d.id) && 'mer'].filter(Boolean),
        featured: FEATURED.includes(d.id), available: true, published: true,
      });
    }
  }
  store.addItem('formulas', { name: 'Menu Découverte', services: 5, price: 18000, description: '', published: true });
  store.addItem('formulas', { name: 'Menu Prestige', services: 7, price: 25000, description: '', published: true });
  for (const g of galleryImages) store.addItem('gallery', { image: g.src, alt: g.alt, category: g.category, published: true });
  for (const { id: _id, ...t } of testimonials) store.addItem('testimonials', { ...t, published: true });
  for (const [year, title, desc] of [
    ['2008', 'La vision', 'Notre chef quitte Douala pour perfectionner son art culinaire en Europe.'],
    ['2012', 'Le retour aux sources', 'De retour en Afrique, il parcourt le continent pour collecter les recettes traditionnelles.'],
    ['2015', 'Naissance du restaurant', "La Saveur de l'Afrique ouvre ses portes à Yaoundé."],
    ['2018', 'Reconnaissance', 'Le restaurant obtient sa première distinction.'],
    ['2021', 'Nouveau chapitre', 'Après une rénovation complète, le restaurant rouvre avec un cadre encore plus élégant.'],
    ['2024', "L'excellence", "La Saveur de l'Afrique est consacré meilleur restaurant traditionnel africain."],
  ]) store.addItem('timeline', { year, title, desc, published: true });
  for (const [title, desc] of [
    ['Tradition', "Des recettes transmises de génération en génération, dans le respect de la cuisine africaine."],
    ['Qualité', 'Des ingrédients locaux et de saison, choisis chez des producteurs que nous connaissons.'],
    ['Hospitalité', 'Chaque client est accueilli comme un membre de la famille.'],
    ['Authenticité', "Chaque plat raconte l'Afrique, ses terres et ses peuples."],
  ]) store.addItem('values', { title, desc, published: true });
}
