# Statunox

Plateforme bilingue de supervision HTTP/HTTPS pour un portfolio professionnel. Statunox permet à chaque compte de suivre ses sites et API, de visualiser leur santé en temps réel, d'historiser les contrôles, d'ouvrir et résoudre automatiquement les incidents, puis d'envoyer des notifications.

## Ce qui est livré

- Landing page et application responsive, en français et en anglais.
- Inscription, connexion, déconnexion, renouvellement de session, vérification d'email et mot de passe oublié.
- Emails transactionnels bilingues et responsives : validation d'inscription, alerte de connexion et réinitialisation du mot de passe via Brevo SMTP.
- Authentification JWT par cookies `HttpOnly`, protection CSRF, CORS explicite et mots de passe BCrypt.
- CRUD des moniteurs avec fréquence de 5, 15, 30 ou 60 minutes et plafond de 20 moniteurs par compte.
- Contrôles HTTP planifiés, mesure du temps de réponse, validation du code attendu et redirections contrôlées.
- Protection SSRF : schémas non HTTP refusés, DNS résolu avant chaque requête/redirection et réseaux locaux/privés réservés bloqués.
- États `OPERATIONAL`, `DEGRADED`, `DOWN` et `PAUSED`.
- Incident ouvert après deux échecs consécutifs, puis résolu automatiquement au retour à la normale.
- Notifications d'incident et de rétablissement avec journalisation et trois tentatives.
- Tableau de bord temps réel par Server-Sent Events (SSE), graphiques réels sur 24 h, 7 j et 30 j, historique paginé et rétention des contrôles de 90 jours.
- Fiche détaillée par moniteur avec disponibilité, latence, historique et contrôle manuel immédiat.
- Documentation OpenAPI, migrations Flyway, health checks, Docker Compose et CI GitHub Actions.

## Architecture

Statunox est un monolithe modulaire : il reste simple à déployer tout en séparant les domaines métier.

```mermaid
flowchart LR
    U["Navigateur Angular"] -->|HTTPS, cookies, XSRF| N["Nginx"]
    N -->|/api et /actuator| A["API Spring Boot"]
    N -->|SPA et assets| U
    A --> AU["Auth & comptes"]
    A --> MO["Moniteurs & contrôles"]
    A --> IN["Incidents & notifications"]
    A --> DA["Dashboard & SSE"]
    AU --> P[("PostgreSQL")]
    MO --> P
    IN --> P
    DA --> P
    MO -->|HTTP sortant validé| T["Sites et API surveillés"]
    IN -->|SMTP ou journal local| E["Fournisseur email"]
```

Le dépôt est organisé ainsi :

```text
.
├── backend/                 Monolithe modulaire Java 21 / Spring Boot
│   └── src/main/java/dev/statunox/
│       ├── auth/            API, application, domaine et infrastructure
│       ├── checks/          API, application, domaine et infrastructure
│       ├── dashboard/       API et orchestration du tableau de bord
│       ├── incidents/       API, application, domaine et infrastructure
│       ├── monitors/        API, application, domaine et infrastructure
│       ├── notifications/   Port e-mail, domaine et adaptateurs
│       ├── users/           API, domaine et persistance
│       ├── security/        JWT, cookies, CSRF, CORS et anti-SSRF
│       ├── common/          Contrats réellement transversaux
│       └── config/          Configuration Spring
├── frontend/                SPA Angular organisée par fonctionnalités
│   ├── src/app/core/        Services et contrats transversaux
│   ├── src/app/features/    Fonctionnalités et routes chargées à la demande
│   ├── src/app/layout/      Structure de l'espace authentifié
│   ├── src/app/shared/      Composants réutilisables
│   └── content/emails/      Contenu FR/EN des e-mails transactionnels
├── docs/architecture.md     Décisions et règles d'architecture
├── .github/workflows/       Pipeline CI
├── scripts/                 Utilitaires locaux non applicatifs
└── docker-compose.yml       Stack complète
```

Les frontières et règles de dépendance sont détaillées dans [`docs/architecture.md`](docs/architecture.md).

## Modèle de données

| Entité              | Rôle et relations principales                                              |
| ------------------- | -------------------------------------------------------------------------- |
| `app_users`         | Compte, langue, fuseau horaire et préférence de notifications              |
| `monitors`          | Appartient à un utilisateur ; URL, code attendu, fréquence et état courant |
| `check_results`     | Appartient à un moniteur ; résultat immuable d'un contrôle                 |
| `incidents`         | Appartient à un moniteur ; un seul incident ouvert à la fois               |
| `notification_logs` | Trace les tentatives, le fournisseur et l'état d'un envoi                  |
| `account_tokens`    | Jeton de vérification/réinitialisation haché, expirant et à usage unique   |
| `refresh_sessions`  | Session de renouvellement hachée, rotative et révocable                    |

Toutes les clés sont des UUID. Les dates sont stockées en UTC. L'isolation des comptes est imposée par les requêtes de dépôt, pas seulement par l'interface.

## Phases de réalisation

1. **Fondations** — monorepo, PostgreSQL, Flyway, modèles, erreurs API et OpenAPI.
2. **Identité et sécurité** — sessions par cookies JWT, CSRF/CORS, vérification d'email, récupération et isolation des comptes.
3. **Moteur de supervision** — CRUD, planification HTTP, états, incidents, rétention et notifications.
4. **Expérience produit** — landing page, application Angular responsive, i18n FR/EN, dashboard et SSE.
5. **Industrialisation** — tests unitaires/intégration/E2E, Docker, health checks, CI, audit et documentation.

Ces cinq phases sont implémentées dans l'état actuel du dépôt.

## API

La documentation interactive est disponible sur `/swagger-ui.html`. Les routes métier nécessitent une session, sauf les routes publiques d'authentification et les sondes de santé.

| Domaine      | Méthode et route                            | Usage                                 |
| ------------ | ------------------------------------------- | ------------------------------------- |
| Auth         | `GET /api/auth/csrf`                        | Initialise le jeton XSRF              |
| Auth         | `POST /api/auth/register`                   | Crée un compte et sa session          |
| Auth         | `POST /api/auth/login`                      | Ouvre une session                     |
| Auth         | `POST /api/auth/refresh`                    | Fait tourner et renouvelle la session |
| Auth         | `POST /api/auth/logout`                     | Révoque et supprime la session        |
| Auth         | `GET /api/auth/me`                          | Retourne le compte courant            |
| Compte       | `POST /api/auth/forgot-password`            | Demande un lien de réinitialisation   |
| Compte       | `POST /api/auth/reset-password`             | Applique un nouveau mot de passe      |
| Compte       | `POST /api/auth/verify-email`               | Valide l'adresse email                |
| Compte       | `POST /api/auth/resend-verification`        | Renvoie la vérification               |
| Profil       | `PATCH /api/users/me`                       | Modifie nom, langue, fuseau et emails |
| Moniteurs    | `GET/POST /api/monitors`                    | Liste paginée et création             |
| Moniteurs    | `GET/PUT/DELETE /api/monitors/{id}`         | Lecture, modification et suppression  |
| Contrôles    | `GET /api/monitors/{id}/checks`             | Historique paginé                     |
| Contrôles    | `POST /api/monitors/{id}/checks`            | Lance immédiatement un contrôle       |
| Métriques    | `GET /api/monitors/{id}/metrics?period=24h` | Série et agrégats d'un moniteur       |
| Incidents    | `GET /api/incidents`                        | Liste paginée                         |
| Incidents    | `GET /api/incidents/{id}`                   | Détail                                |
| Dashboard    | `GET /api/dashboard/summary`                | Agrégats du compte                    |
| Dashboard    | `GET /api/dashboard/metrics?period=24h`     | Série réelle du compte                |
| Temps réel   | `GET /api/dashboard/events`                 | Événements SSE                        |
| Exploitation | `GET /actuator/health/readiness`            | Sonde de disponibilité                |

Les erreurs suivent un format JSON stable avec code HTTP, message, chemin, horodatage et erreurs de validation éventuelles.

## Démarrage avec Docker

Prérequis : Docker Desktop ou Docker Engine avec Compose.

```powershell
Copy-Item .env.example .env
```

Remplacez au minimum `POSTGRES_PASSWORD` et `JWT_SECRET` dans `.env`. Le secret JWT doit contenir au moins 32 caractères aléatoires.

```powershell
docker compose up --build
```

Ouvrez ensuite :

- application : `http://localhost:8088`
- OpenAPI : `http://localhost:8088/swagger-ui.html`
- santé : `http://localhost:8088/actuator/health`

La base `statunox` est créée automatiquement par l'image PostgreSQL au premier démarrage. pgAdmin est volontairement isolé dans le profil de développement et ne démarre pas avec la stack applicative :

```powershell
docker compose --profile dev up -d pgadmin
```

Ouvrez ensuite `http://localhost:5050` et connectez-vous avec `PGADMIN_DEFAULT_EMAIL` et `PGADMIN_DEFAULT_PASSWORD` définis dans `.env`. Le serveur **Statunox PostgreSQL** est déjà enregistré avec :

- hôte : `postgres`
- port : `5432`
- base de maintenance : `statunox`
- utilisateur : `statunox`
- mot de passe PostgreSQL : valeur de `POSTGRES_PASSWORD`

Le mot de passe PostgreSQL reste volontairement demandé lors de la première connexion et n'est jamais enregistré dans le dépôt.

### Emails transactionnels avec Brevo

Les emails utilisent `EMAIL_PROVIDER=log` par défaut afin que le projet reste démarrable sans secret. Aucun jeton ni corps d'email n'est écrit dans les logs. Pour activer Brevo :

1. authentifiez votre domaine et créez un expéditeur transactionnel dans Brevo ;
2. ouvrez **Paramètres → SMTP & API → SMTP** puis créez une clé SMTP dédiée à Statunox ;
3. complétez les valeurs suivantes dans votre fichier privé `.env` :

```dotenv
EMAIL_PROVIDER=smtp
EMAIL_FROM=notifications@votre-domaine-verifie.fr
EMAIL_FROM_NAME=Statunox
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USERNAME=votre-login-smtp-brevo
SMTP_PASSWORD=votre-cle-smtp-brevo
SMTP_AUTH=true
SMTP_STARTTLS=true
SMTP_STARTTLS_REQUIRED=true
SMTP_SSL_ENABLE=false
```

`SMTP_USERNAME` doit contenir le **login SMTP Brevo** et `SMTP_PASSWORD` une **clé SMTP**, pas le mot de passe du compte ni une clé API. Redémarrez ensuite le backend :

```powershell
docker compose up -d --build backend frontend
```

Statunox envoie alors :

- un lien de validation valable 24 heures après l'inscription ;
- une alerte de sécurité après chaque connexion réussie, avec date, IP et navigateur ;
- un lien de réinitialisation valable 30 minutes pour le mot de passe oublié.

Les textes FR/EN et les modèles complets HTML/texte sont centralisés dans `frontend/content/emails/`. Le build Maven les embarque comme ressources ; le backend sélectionne le modèle, injecte des valeurs échappées, crée les liens signés et délègue l'envoi SMTP. La copie éditoriale OpenAPI se trouve dans `frontend/content/api/`.

L'API renvoie également des codes stables (`EMAIL_ALREADY_REGISTERED`, `URL_PRIVATE_DESTINATION`, etc.) plutôt que des phrases. Leur traduction se trouve dans `frontend/src/app/core/i18n.service.ts`.

Un échec temporaire de Brevo est journalisé sans exposer le contenu ou le jeton et ne bloque pas la création de compte ou la connexion. En production, configurez également `COOKIE_SECURE=true`, des origines HTTPS précises et `FRONTEND_URL`.

Pour arrêter sans perdre PostgreSQL :

```powershell
docker compose down
```

La suppression volontaire des données nécessite `docker compose down --volumes`.

## Développement local

Prérequis :

- JDK 21 et Maven 3.9+
- Node.js 24 et npm 11
- PostgreSQL 17, ou Docker pour les tests d'intégration

Backend :

```powershell
Set-Location backend
mvn spring-boot:run
```

Frontend :

```powershell
Set-Location frontend
npm ci
npm start
```

Le proxy Angular relaie `/api`, `/actuator`, `/v3/api-docs` et `/swagger-ui` vers `http://localhost:8080`.

## Tests et qualité

```powershell
# Backend : tests unitaires et PostgreSQL réel via Testcontainers
Set-Location backend
mvn test

# Variante entièrement conteneurisée (utile sans JDK/Maven local)
Set-Location ..
docker compose --env-file .env.example --profile test run --rm backend-tests

# Frontend : tests de composants
Set-Location frontend
npm test -- --watch=false

# Build de production
npm run build

# Parcours publics réels dans Chromium
npx playwright install chromium
npm run e2e
```

La CI exécute ces contrôles sur chaque push et pull request. Le test d'intégration démarre PostgreSQL 17, applique Flyway et demande à Hibernate de valider le schéma, ce qui détecte les écarts entre migrations et entités.

## Règles métier essentielles

- Un contrôle est `OPERATIONAL` si le code HTTP correspond et que la latence reste sous le seuil configuré.
- Il est `DEGRADED` si le code correspond mais que la latence dépasse `CHECK_DEGRADED_THRESHOLD_MS`.
- Il est `DOWN` après une erreur réseau, un délai dépassé ou un code inattendu.
- Deux contrôles en échec consécutifs ouvrent un incident ; le premier succès suivant le résout.
- Une notification est créée à l'ouverture et à la résolution, puis tentée jusqu'à trois fois.
- Les résultats de contrôle vieux de plus de 90 jours sont supprimés quotidiennement.

## Choix techniques

- **Angular standalone** et signals pour une SPA compacte, sans couche d'état globale prématurée.
- **Spring Boot + JPA/Flyway** pour une API typée et un schéma versionné.
- **PostgreSQL** pour les contraintes relationnelles et l'index unique partiel garantissant un seul incident ouvert.
- **SSE** pour les mises à jour serveur vers client sans la complexité d'un WebSocket bidirectionnel.
- **Cookies JWT courts + renouvellement** pour éviter d'exposer les jetons au stockage JavaScript.
- **Inter embarquée localement** : aucun appel à un CDN de police lors de l'exécution.

## Évolutions possibles

Pour un passage à plus grande échelle : extraction des contrôles dans une file de travaux, outbox transactionnelle pour les notifications, agrégats journaliers avant purge, limitation distribuée des tentatives de connexion et épinglage DNS pendant les connexions HTTP.
