// Toutes les informations pratiques du restaurant se modifient ici.
export const restaurant = {
  name: "La Saveur de l'Afrique",
  // Numéro WhatsApp au format international, ex. '+237 6XX XXX XXX'.
  // Tant qu'il est vide, les formulaires préviennent le client au lieu d'envoyer.
  whatsapp: '',
  phone: '+237 123 456 789',
  email: 'contact@lasaveurdelafrique.com',
  street: '123 Boulevard de la République',
  city: 'Yaoundé, Cameroun',
  timeZone: 'Africa/Douala',
  // Adresses complètes (https://...). Un réseau laissé vide n'est pas affiché.
  social: {
    Facebook: '',
    Instagram: '',
    Twitter: '',
  },
};

// Jours : 0 = dimanche ... 6 = samedi
export const openingHours = [
  { label: 'Lundi - Jeudi', days: [1, 2, 3, 4], open: '11:30', close: '22:30' },
  { label: 'Vendredi - Samedi', days: [5, 6], open: '11:30', close: '23:30' },
  { label: 'Dimanche', days: [0], open: '12:00', close: '21:00' },
];

// La dernière réservation est acceptée 60 minutes avant la fermeture.
export const LAST_BOOKING_MARGIN = 60;
