# La Saveur de l'Afrique

Site du restaurant et back-office d'administration. React et Vite pour l'interface, Express et SQLite pour le serveur. Node 24 ou plus récent.

## Lancer le site

```bash
npm install
npm run dev      # développement : http://localhost:5173
```

Pour la version publiée :

```bash
npm run build
npm start        # http://localhost:3000
```

## Back-office

Il se trouve à l'adresse `/admin`. Au premier lancement, le serveur affiche un **code d'installation** dans son terminal : il sert à créer le premier compte.

Tout le contenu s'y modifie : réservations, messages, carte, photos, textes, horaires, fermetures, coordonnées et comptes.

## Données

La base et les photos envoyées sont dans le dossier `data/`, ignoré par Git. **Sauvegardez ce dossier régulièrement**, serveur arrêté : il contient les réservations. `server/seed.js` ne sert qu'à remplir une base vide.

## Mise en ligne

Il faut un hébergement qui exécute Node en continu avec un disque persistant (VPS, Railway, Render avec disque...). Un hébergement statique ne suffit pas.

| Variable | Rôle |
| --- | --- |
| `PORT` | Port d'écoute (3000 par défaut) |
| `DATA_DIR` | Dossier des données, à placer sur le disque persistant |
| `SITE_URL` | Adresse publique, ex. `https://exemple.com` |
| `TRUST_PROXY` | Nombre de proxys devant le serveur, souvent `1`. Nécessaire pour les cookies sécurisés et les limites par visiteur |

## Vérifications

```bash
npm test
npm run lint
```

## Organisation

- `shared/` : schéma du contenu, règles de réservation, validation (serveur et navigateur)
- `server/` : API, base de données, rendu des métadonnées, tests
- `src/site/` : site public
- `src/admin/` : back-office
- `src/photo/` : photos originales, non publiées
