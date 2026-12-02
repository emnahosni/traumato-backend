# Trauma_Care — Assistant IA Traumatologie & Fractures (FR / AR)

Application médicale bilingue (**Français / Arabe RTL**) d'aide à la recherche documentaire sourcée sur les fractures, développée dans le cadre du projet **TEKUP 2026/2027**.

> **Avertissement :** Prototype universitaire utilisant uniquement des données fictives. L'application ne pose aucun diagnostic, ne prescrit aucun traitement et ne calcule aucune dose : la décision clinique reste au médecin.

---

## Architecture du dépôt

- **`app/`** — Backend **FastAPI** (PostgreSQL + `pgvector`, modèles SQLAlchemy, authentification OAuth2 JWT et gestion des invitations).
- **`frontend/`** — Interface web **Next.js 16 (TypeScript + Tailwind CSS v4)** avec mode clair/sombre, support bilingue FR/AR (`LTR`/`RTL`) et intégration directe avec le backend.

---

## Ce qui a été réalisé côté Frontend (`frontend/`)

### 1. Intégration Live avec le Backend (Étape 1)
- **Connexion (`/login`)** : Authentification OAuth2 (`POST /auth/login` en `application/x-www-form-urlencoded`) + récupération du profil (`GET /auth/me`) et vérification de santé (`GET /health`).
- **Inscription par invitation (`/register`)** : Création de compte via `POST /auth/register-with-invite` avec validation du code d'invitation (`INVITE-TUN-2026`) et du numéro **CNOM**.
- **Administration (`/admin/invitations`)** : Génération de codes d'invitation (`POST /auth/invite`) réservée à l'administrateur, avec copie rapide et file de vérification manuelle des comptes/CNOM.
- **Mode Aperçu hors ligne** : Si le backend FastAPI n'est pas lancé localement, `/login` propose un mode aperçu pour tester les 3 rôles (**Médecin**, **Référent médical**, **Administrateur**).

### 2. Interfaces prêtes pour l'Étape 2 (RAG & Cahier des charges)
- **Assistant IA (`/chat`)** : Historique des sessions, streaming progressif simulé, citations cliquables (`document_title`, `page_number`, extrait), avertissement sous chaque réponse, gestion « hors corpus » si aucune source n'est trouvée, résumé de session et bouton de signalement.
- **Listes de vérification (`/checklists`)** : Checklists interactives bilingues FR/AR pour la prise en charge des fractures (fracture ouverte, syndrome des loges, col fémoral).
- **Corpus validé (`/documents`)** : Recherche, filtres par langue (`FR`/`AR`) et statut, résumé de protocole, et validation réservée au **Référent médical**.
- **Signalements (`/reports`)** : File de relecture des réponses signalées, avec traitement réservé au **Référent médical**.
- **Notifications & Confort** : Cloche de notifications système (sans aucune donnée médicale), mode sombre, bascule `FR / AR` et option 2FA dans le menu profil.

---

## Lancer le projet en local

### Backend (FastAPI + PostgreSQL/pgvector)
```bash
docker compose up --build
```
L'API sera accessible sur `http://localhost:8000` (documentation Swagger sur `/docs`).

### Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
L'interface sera accessible sur `http://localhost:3000`.
(Variable d'environnement par défaut dans `frontend/.env.local` : `NEXT_PUBLIC_API_URL=http://localhost:8000`.)
