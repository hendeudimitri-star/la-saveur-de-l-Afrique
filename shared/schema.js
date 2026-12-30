// Description unique du contenu administrable : elle sert à la fois
// à valider les données côté serveur et à générer les formulaires du back-office.

export const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export const TAGS = [
  { value: 'vegetarien', label: 'Végétarien' },
  { value: 'epice', label: 'Épicé' },
  { value: 'mer', label: 'Produits de la mer' },
  { value: 'sans-gluten', label: 'Sans gluten' },
];

export const STATUSES = {
  pending: 'À confirmer',
  confirmed: 'Confirmée',
  arrived: 'Venue',
  declined: 'Refusée',
  cancelled: 'Annulée',
  noshow: 'Absente',
};
// Statuts qui occupent réellement des places en salle.
export const OCCUPYING = ['pending', 'confirmed', 'arrived'];

const published = { key: 'published', label: 'Visible sur le site', type: 'bool', default: true };

export const COLLECTIONS = {
  categories: {
    title: 'Catégories', one: 'catégorie', name: 'name',
    fields: [
      { key: 'name', label: 'Nom', required: true, max: 60 },
      { key: 'intro', label: 'Phrase de présentation', max: 200 },
    ],
  },
  dishes: {
    title: 'Plats et boissons', one: 'plat', name: 'name',
    fields: [
      { key: 'name', label: 'Nom', required: true, max: 120 },
      { key: 'category', label: 'Catégorie', type: 'select', ref: 'categories', required: true },
      { key: 'description', label: 'Description', type: 'textarea', max: 500 },
      { key: 'price', label: 'Prix (FCFA)', type: 'number', required: true },
      { key: 'priceMax', label: 'Prix maximum (FCFA)', type: 'number', help: 'Seulement pour une fourchette de prix' },
      { key: 'image', label: 'Photo', type: 'image' },
      { key: 'badge', label: 'Étiquette', max: 24, help: 'Ex. Signature, Fait maison' },
      { key: 'tags', label: 'Régime et goût', type: 'tags', options: TAGS },
      { key: 'featured', label: "En vedette sur l'accueil", type: 'bool' },
      { key: 'available', label: 'Disponible', type: 'bool', default: true, help: 'Décoché, le plat reste à la carte avec la mention « Épuisé »' },
      published,
    ],
  },
  formulas: {
    title: 'Menus dégustation', one: 'menu', name: 'name',
    fields: [
      { key: 'name', label: 'Nom', required: true, max: 80 },
      { key: 'services', label: 'Nombre de services', type: 'number', min: 1, max: 20 },
      { key: 'price', label: 'Prix (FCFA)', type: 'number', required: true },
      { key: 'description', label: 'Description', type: 'textarea', max: 500 },
      published,
    ],
  },
  gallery: {
    title: 'Galerie', one: 'photo', name: 'alt',
    fields: [
      { key: 'image', label: 'Photo', type: 'image', required: true },
      { key: 'alt', label: 'Légende', required: true, max: 120 },
      { key: 'category', label: 'Rubrique', required: true, max: 40, help: 'Ex. Plats, Restaurant, Équipe' },
      published,
    ],
  },
  testimonials: {
    title: 'Avis clients', one: 'avis', name: 'name',
    fields: [
      { key: 'name', label: 'Nom', required: true, max: 80 },
      { key: 'role', label: 'Précision', max: 80 },
      { key: 'content', label: 'Avis', type: 'textarea', required: true, max: 600 },
      { key: 'rating', label: 'Note sur 5', type: 'number', min: 1, max: 5, required: true, default: 5 },
      { key: 'image', label: 'Portrait', type: 'image' },
      published,
    ],
  },
  timeline: {
    title: 'Dates clés', one: 'date', name: 'title',
    fields: [
      { key: 'year', label: 'Année', required: true, max: 20 },
      { key: 'title', label: 'Titre', required: true, max: 80 },
      { key: 'desc', label: 'Texte', type: 'textarea', max: 400 },
      published,
    ],
  },
  values: {
    title: 'Valeurs', one: 'valeur', name: 'title',
    fields: [
      { key: 'title', label: 'Titre', required: true, max: 60 },
      { key: 'desc', label: 'Texte', type: 'textarea', max: 400 },
      published,
    ],
  },
};

const t = (key, label, extra) => ({ key, label, ...extra });
const area = (key, label, extra) => ({ key, label, type: 'textarea', max: 1500, ...extra });
const image = (key, label) => ({ key, label, type: 'image' });

export const DOCS = {
  settings: {
    title: 'Réglages',
    groups: [
      { title: 'Restaurant', fields: [
        t('name', 'Nom', { required: true, max: 80 }),
        t('phone', 'Téléphone', { type: 'tel' }),
        t('whatsapp', 'WhatsApp', { type: 'tel', help: 'Format international, ex. +237 6XX XXX XXX. Vide : les boutons WhatsApp sont masqués.' }),
        t('email', 'Email', { type: 'email' }),
        t('street', 'Adresse'),
        t('city', 'Ville'),
        t('mapsUrl', 'Lien Google Maps', { type: 'url', max: 500 }),
      ] },
      { title: 'Réseaux sociaux', fields: [
        t('facebook', 'Facebook', { type: 'url' }),
        t('instagram', 'Instagram', { type: 'url' }),
        t('tiktok', 'TikTok', { type: 'url' }),
        t('twitter', 'X (Twitter)', { type: 'url' }),
      ] },
      { title: "Bandeau d'annonce", fields: [
        t('announcementActive', 'Afficher le bandeau', { type: 'bool' }),
        t('announcement', 'Texte', { max: 160 }),
      ] },
      { title: 'Moteurs de recherche', fields: [
        area('seoDescription', 'Description du site', { max: 300 }),
      ] },
    ],
  },
  booking: {
    title: 'Horaires et réservations',
    groups: [
      { title: 'Réservations en ligne', fields: [
        t('enabled', 'Accepter les réservations en ligne', { type: 'bool' }),
        t('autoConfirm', 'Confirmer automatiquement', { type: 'bool', help: 'Sinon, chaque demande attend votre validation' }),
        t('capacity', 'Places disponibles en même temps', { type: 'number', min: 1, max: 1000, required: true }),
        t('maxGuests', 'Personnes maximum par réservation', { type: 'number', min: 1, max: 100, required: true }),
        t('stay', "Durée d'un repas (minutes)", { type: 'number', min: 30, max: 360, required: true }),
        t('interval', 'Écart entre deux créneaux (minutes)', { type: 'number', min: 10, max: 120, required: true }),
        t('lastMargin', 'Dernière réservation avant la fermeture (minutes)', { type: 'number', min: 0, max: 240, required: true }),
        t('maxDays', "Ouverture du calendrier (jours à l'avance)", { type: 'number', min: 1, max: 365, required: true }),
      ] },
      { title: "Horaires d'ouverture", fields: [
        { key: 'hours', label: 'Horaires', type: 'list', fixed: DAYS, max: 7, fields: [
          t('open', 'Ouverture', { type: 'time', required: true }),
          t('close', 'Fermeture', { type: 'time', required: true }),
          t('closed', 'Fermé', { type: 'bool' }),
        ] },
      ] },
      { title: 'Fermetures exceptionnelles', fields: [
        { key: 'closures', label: 'Fermetures', type: 'list', one: 'fermeture', fields: [
          t('from', 'Du', { type: 'date', required: true }),
          t('to', 'Au', { type: 'date', required: true }),
          t('label', 'Motif', { max: 80 }),
        ] },
      ] },
    ],
  },
  content: {
    title: 'Textes et images',
    groups: [
      { title: 'Accueil', fields: [
        t('heroTitle', 'Grand titre', { required: true, max: 90 }),
        area('heroText', 'Texte sous le titre', { max: 300 }),
        t('introTitle', 'Titre de présentation', { max: 90 }),
        area('introText', 'Présentation'),
        image('introImage', 'Photo de présentation'),
        t('roomTitle', 'Titre de la salle', { max: 90 }),
        area('roomText', 'Texte de la salle'),
        image('roomImage', 'Photo de la salle'),
      ] },
      { title: 'Notre histoire', fields: [
        t('aboutTitle', 'Titre', { max: 90 }),
        area('aboutLead', 'Introduction', { max: 400 }),
        area('aboutBody', 'Texte', { max: 4000, help: 'Laissez une ligne vide entre deux paragraphes' }),
        image('aboutImage', 'Photo'),
        t('chefTitle', 'Titre du chef', { max: 90 }),
        area('chefText', 'Texte du chef'),
        image('chefImage', 'Photo du chef'),
      ] },
      { title: 'Autres pages', fields: [
        area('menuIntro', 'Introduction de la carte', { max: 300 }),
        t('formulasTitle', 'Titre des menus dégustation', { max: 90 }),
        area('formulasText', 'Texte des menus dégustation', { max: 500 }),
        area('galleryIntro', 'Introduction de la galerie', { max: 300 }),
        area('bookingIntro', 'Introduction de la réservation', { max: 300 }),
        area('contactIntro', 'Introduction du contact', { max: 300 }),
      ] },
    ],
  },
};

export const docFields = (key) => DOCS[key].groups.flatMap((g) => g.fields);
