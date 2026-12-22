# 🩺 Cabinet Médical — Application MERN

Application web de gestion d'un cabinet médical : prise de rendez-vous, dossiers médicaux et ordonnances.
Stack : **MongoDB, Express, React, Node.js**, avec une authentification **JWT** et des mots de passe hachés avec **bcrypt**.

- 🌐 Front-End (Vercel) : _à compléter_
- ⚙️ API (Render) : _à compléter_

## Rôles

| Rôle | Ce qu'il peut faire |
|---|---|
| **Patient** | S'inscrire, remplir son dossier médical, prendre ou annuler un rendez-vous, voir ses ordonnances |
| **Médecin** | S'inscrire (avec spécialité), voir ses rendez-vous, les confirmer, consulter le dossier de ses patients, rédiger des ordonnances |
| **Admin** | Gérer les services et leurs médecins, créer des comptes (médecins / admins), tout superviser |

## Les 5 modèles Mongoose

| # | Modèle | Relation | Description |
|---|---|---|---|
| 1 | `User` | — | nom, email, mot de passe (haché), rôle, spécialité |
| 2 | `DossierMedical` | **1:1** avec `User` (patient, `unique`) | groupe sanguin, allergies, antécédents |
| 3 | `Service` | **N:N** avec `User` (`medecins: [ObjectId]`) | Un service a plusieurs médecins, un médecin travaille dans plusieurs services |
| 4 | `RendezVous` | **1:N** (patient, médecin, service) | date, motif, statut |
| 5 | `Ordonnance` | Interaction liée à un `RendezVous` | médicaments (sous-documents), notes |

Les contrôleurs utilisent `.populate()` pour charger les médecins d'un service et les patients, médecins et services d'un rendez-vous.

## Structure

```
backend/
  config/db.js            connexion MongoDB
  models/                 5 schémas Mongoose
  controllers/            logique métier (CRUD)
  routes/                 définition des routes Express
  middlewares/            protect (JWT), authorize (rôles), gestion des erreurs
  utils/generateToken.js
  seed.js                 données de démonstration
  server.js
frontend/
  src/api/axios.js        instance Axios + intercepteurs (token, 401)
  src/store/              Redux Toolkit : store.js + authSlice.js (createAsyncThunk loginUser)
  src/hooks/useFetch.js   hook personnalisé de chargement
  src/components/         Navbar, ProtectedRoute, FormInput, Alert, Loader, StatutBadge
  src/pages/              pages (patient, médecin, admin)
```

## API

| Méthode | Route | Accès |
|---|---|---|
| POST | `/api/auth/register` · `/api/auth/login` | Public |
| GET | `/api/auth/me` | Connecté |
| GET/POST/PUT/DELETE | `/api/users` | Admin |
| GET | `/api/services` | Connecté |
| POST/PUT/DELETE | `/api/services/:id` | Admin |
| GET | `/api/rendez-vous` (filtré selon le rôle) | Connecté |
| POST | `/api/rendez-vous` | Patient |
| PATCH | `/api/rendez-vous/:id/statut` | Patient (annuler) / Médecin / Admin |
| DELETE | `/api/rendez-vous/:id` | Admin |
| GET/PUT | `/api/dossiers/me` | Patient |
| GET | `/api/dossiers/patient/:id` | Médecin (ses patients) / Admin |
| GET | `/api/ordonnances` | Connecté |
| POST/PUT | `/api/ordonnances/:id` | Médecin |
| DELETE | `/api/ordonnances/:id` | Médecin auteur / Admin |

## Installation locale

```bash
# Backend
cd backend
cp .env.example .env     # puis remplir MONGO_URI et JWT_SECRET
npm install
npm run seed             # (optionnel) données de démonstration
npm run dev              # http://localhost:5000

# Frontend
cd frontend
cp .env.example .env
npm install
npm run dev              # http://localhost:5173
```

Comptes de démonstration (après `npm run seed`) :
- admin@cabinet.tn / admin123
- salah@cabinet.tn, meriem@cabinet.tn / medecin123
- patient@cabinet.tn / patient123

## Déploiement

1. **MongoDB Atlas** : créer un cluster M0, un utilisateur de base de données, et autoriser l'IP `0.0.0.0/0`. Copier l'URI de connexion.
2. **Render** (Web Service) : Root Directory `backend`, Build `npm install`, Start `npm start`.
   Variables : `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` (= l'URL Vercel).
3. **Vercel** : Root Directory `frontend`, Framework Vite.
   Variable : `VITE_API_URL` = `https://<ton-api>.onrender.com/api`.
   Le fichier `vercel.json` redirige toutes les routes vers `index.html` (routage React).
