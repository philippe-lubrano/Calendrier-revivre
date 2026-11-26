# Calendrier-revivre

Application de réservation de créneaux d'animation construite avec **Vite + React** et **Firebase Firestore**.

## Fonctionnalités

L'application propose trois calendriers indépendants :

| Calendrier | URL |
|------------|-----|
| Groupes de parole en visio | `/groupes-visio` |
| Activités à Toulouse | `/activites-toulouse` |
| Ateliers & Groupes thématiques | `/ateliers-groupes-thematiques` |

- **Accueil (`/`)** : liste les trois calendriers.
- **Calendrier** : calendrier interactif avec react-calendar, filtré sur le calendrier concerné.
  - Jours avec créneaux disponibles (< 2 animateurs) : pastille verte, cliquables.
  - Jours complets (2 animateurs) : grisés et non cliquables.
  - Modale d'inscription : prénom + case d'engagement + envoi vers Firestore.
  - Paramètre `?month=YYYY-MM` (ex : `/groupes-visio?month=2026-11`) : ouvre le calendrier sur le mois demandé. Le mois affiché est ensuite maintenu dans l'URL lors de la navigation, ce qui rend chaque lien partageable. Une valeur absente ou invalide affiche le mois courant.

Les trois calendriers sont définis dans [`src/categories.js`](src/categories.js) : ajouter une entrée à ce tableau crée automatiquement la route publique correspondante.

## Prérequis

- Node.js ≥ 18
- Un projet Firebase avec Firestore activé

## Installation

```bash
npm install
```

## Configuration Firebase

Copier `.env.example` en `.env.local` et renseigner les valeurs de votre projet Firebase :

```bash
cp .env.example .env.local
```

Les variables à définir :

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Ces valeurs se trouvent dans la console Firebase → Paramètres du projet → Général → Vos applications.

### Structure Firestore

Collection `slots` :

| Champ       | Type     | Description                                                              |
|-------------|----------|--------------------------------------------------------------------------|
| `date`      | string   | Date au format `YYYY-MM-DD`                                              |
| `time`      | string   | Horaire, ex : `19h-21h`                                                  |
| `category`  | string   | Calendrier du créneau : `groupes-visio`, `activites-toulouse` ou `ateliers-groupes-thematiques` |
| `animators` | array    | Tableau d'objets `{ name: string }` (max 2)                              |

Chaque calendrier ne lit que les créneaux dont `category` correspond à son URL.

> **Créneaux existants** : les documents créés avant l'ajout du champ `category` n'apparaissent dans aucun calendrier. Ajoutez-leur le champ `category` (Console Firebase → Firestore Database → collection `slots`) avec la valeur du calendrier souhaité.

### Règles Firestore (important)

Si vous voyez l'erreur `Missing or insufficient permissions`, vos règles Firestore bloquent la collection `slots`.

Dans Firebase Console → Firestore Database → Rules, utilisez au minimum :

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /slots/{slotId} {
      allow read: if true;
      allow create, update, delete: if true;
    }
  }
}
```

⚠️ Ces règles sont permissives (MVP / démo). Pour la production, ajoutez une authentification et limitez les droits d'écriture (création/suppression) aux utilisateurs autorisés.

## Lancer le serveur de développement

```bash
npm run dev
```

## Build de production

```bash
npm run build
```
