# DemsApple

Application mobile de **visioconference et appels audio** avec systeme d'abonnement monetise via **Stripe**. Concu pour offrir une experience d'appel fluide en peer-to-peer grace a WebRTC.

---

## Fonctionnalites

**Communication**
- Appels audio en temps reel (P2P)
- Appels video HD avec picture-in-picture
- Signaling WebRTC via Socket.io
- Controles en appel : mute micro, couper camera, raccrocher
- Notification d'appel entrant avec accept/reject
- Historique complet des appels (duree, type, statut)

**Monetisation**
- 4 plans d'abonnement gerees via Stripe Checkout
- Portail Stripe pour gerer son abonnement
- Webhooks securises pour synchroniser les paiements en temps reel
- Verification du plan actif avant chaque appel

| Plan | Prix | Acces |
|------|------|-------|
| Free | 0€ | Recherche utilisateurs uniquement |
| Audio | 4,99€/mois | Appels audio illimites |
| Video HD | 9,99€/mois | Appels video HD + audio |
| Pro | 19,99€/mois | Conferences multi-participants, video 4K |

**Utilisateurs**
- Inscription / connexion securisee (JWT + bcrypt)
- Recherche d'utilisateurs en temps reel
- Profil avec gestion de compte
- Stockage securise du token (SecureStore)

---

## Stack technique

### Mobile
| Technologie | Usage |
|-------------|-------|
| React Native (Expo) | Framework mobile cross-platform |
| react-native-webrtc | Appels video/audio P2P |
| Socket.io Client | Signaling temps reel |
| Stripe React Native | Integration paiement |
| Zustand | State management |
| React Navigation | Navigation Stack + Tabs |

### Backend
| Technologie | Usage |
|-------------|-------|
| Node.js + Express | API REST |
| Prisma ORM | Acces base de donnees |
| SQLite / PostgreSQL | Base de donnees (SQLite en dev, PostgreSQL en prod) |
| Socket.io | Serveur de signaling WebRTC |
| Stripe SDK | Gestion des abonnements |
| JWT + bcrypt | Authentification |

---

## Architecture

```
DemsApple/
├─��� backend/
│   ├── prisma/              # Schema DB + migrations + seed
│   └── src/
│       ├── controllers/     # Auth, Calls, Subscriptions, Users
│       ├── middleware/       # JWT auth, verification plan
│       ├── routes/           # Endpoints API REST
│       ├── services/         # Stripe service
│       ├── socket/           # Signaling WebRTC (Socket.io)
│       ├── lib/              # Prisma singleton
│       ├── app.js            # Config Express
│       └── index.js          # Entry point serveur
│
├���─ mobile/
│   ├── src/
│   │   ├── screens/         # Login, Register, Home, Call, Subscription, Profile
│   │   ├── services/        # API client, WebRTC, Socket.io
│   │   ├── store/           # Zustand (auth, call state)
│   │   ├── hooks/           # useCall (orchestration appels)
│   │   ├── navigation/      # Stack + Tab navigators
│   │   └── constants/       # Config (API URL, plans, Stripe key)
│   └── App.js               # Entry point mobile
│
└── CLAUDE.md
```

---

## Flux d'appel (WebRTC)

```
Caller                    Serveur                   Receiver
  │                         │                          │
  ├── call:initiate ───────>│── call:incoming ────────>│
  │                         │                          │
  │                         │<──── call:accept ────────┤
  │<── call:accepted ───────│                          │
  │                         │                          │
  ├── webrtc:offer ────────>│── webrtc:offer ───────���─>│
  │                         │                          │
  │                         │<── webrtc:answer ────────┤
  │<��─ webrtc:answer ───────���                          │
  │                         │                          │
  │<═══════ P2P connection etablie (audio/video) ═════>│
```

---

## Installation

### Prerequis
- Node.js >= 18
- npm
- Expo CLI (`npm install -g expo-cli`)
- Compte Stripe (pour les cles API)

### Backend

```bash
cd backend
npm install
cp .env.example .env    # Configurer les variables d'environnement
npx prisma migrate dev --name init
node prisma/seed.js     # Utilisateurs de test
npm run dev             # Demarre sur http://localhost:4000
```

### Mobile

```bash
cd mobile
npm install
npx expo start
```

> Modifier `API_URL` dans `mobile/src/constants/config.js` avec votre IP locale pour tester sur un appareil physique.

### Variables d'environnement (backend/.env)

```env
DATABASE_URL="file:./dev.db"          # SQLite en dev
JWT_SECRET=your_secret_key_here
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_AUDIO=price_...
STRIPE_PRICE_VIDEO=price_...
STRIPE_PRICE_PRO=price_...
CLIENT_URL=http://localhost:8081
```

### Stripe Webhooks (local)

```bash
stripe listen --forward-to localhost:4000/webhook/stripe
```

---

## API Endpoints

| Methode | Route | Description | Auth |
|---------|-------|-------------|------|
| POST | `/api/auth/register` | Inscription | Non |
| POST | `/api/auth/login` | Connexion | Non |
| GET | `/api/auth/me` | Profil connecte | Oui |
| GET | `/api/users/search?q=` | Recherche utilisateurs | Oui |
| GET | `/api/users/:id` | Profil utilisateur | Oui |
| PATCH | `/api/users/me` | Modifier son profil | Oui |
| POST | `/api/subscriptions/checkout` | Souscrire a un plan | Oui |
| POST | `/api/subscriptions/portal` | Portail gestion Stripe | Oui |
| DELETE | `/api/subscriptions` | Annuler abonnement | Oui |
| POST | `/api/calls/initiate` | Lancer un appel | Oui + Plan |
| PATCH | `/api/calls/:id/status` | Mettre a jour statut appel | Oui |
| GET | `/api/calls/history` | Historique des appels | Oui |
| GET | `/health` | Health check | Non |

---

## Comptes de test

| Email | Mot de passe | Plan |
|-------|-------------|------|
| alice@example.com | password123 | VIDEO |
| bob@example.com | password123 | FREE |

---

## Licence

MIT
