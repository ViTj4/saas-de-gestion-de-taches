# Architecture du frontend

[Retour au README](../README.md)

## Répartition des responsabilités

```text
Navigateur
  └── Next.js : pages React, routes /api, cookie de session
        └── Express : authentification, autorisations, règles métier
              └── Prisma et MongoDB : stockage
```

Le navigateur utilise les routes `/api` sur l’origine du frontend. Le serveur
Next convertit le cookie de session en en-tête Bearer pour contacter Express.
L’API Express ne doit donc pas être appelée directement depuis les composants
client. Les restrictions CORS d’Express ne s’appliquent pas à ces échanges
serveur à serveur ; élargir CORS n’est pas nécessaire pour démarrer le frontend
sur le port 3000 avec cette architecture.

## Organisation des sources

| Emplacement                 | Responsabilité                                                                   |
| --------------------------- | -------------------------------------------------------------------------------- |
| `src/app/`                  | Pages App Router, layouts, chargements, erreurs et route 404.                    |
| `src/app/api/`              | Relais HTTP vers le backend, contrôles de session, d’origine et de données.      |
| `src/components/`           | Composants d’interface génériques et fournisseurs de contexte.                   |
| `src/components/auth/`      | Formulaires, protection des pages et traitement des erreurs de session.          |
| `src/components/account/`   | Profil et changement de mot de passe.                                            |
| `src/components/projects/`  | Projets, tâches, commentaires, actions et synchronisation.                       |
| `src/components/dashboard/` | Vues personnelles, statistiques et changement de statut Kanban.                  |
| `src/components/calendar/`  | Calendrier des tâches d’un projet.                                               |
| `src/components/Modals/`    | Fenêtres et formulaires réutilisables de création, modification et confirmation. |
| `src/lib/queries/`          | Requêtes et mutations utilisées par TanStack Query.                              |
| `src/lib/server/`           | Appels Express et gestion de session, réservés au serveur.                       |
| `src/lib/`                  | Validateurs, conversions des réponses API et sélecteurs purs.                    |
| `src/stores/`               | Store Zustand pour les états d’interface partagés.                               |
| `src/styles/globals.css`    | Tailwind et variables du thème.                                                  |
| `public/`                   | Logos, icônes SVG et images.                                                     |

### Conventions Next.js conservées

- `page.js` expose une page ; `layout.js` fournit son enveloppe partagée.
- `(routes)` et `(application)` sont des groupes d’organisation, absents des URL.
- Le layout de `(application)` vérifie la connexion et installe le menu, le footer et le state du compte.
- `[projectId]` représente un identifiant variable dans l’URL, par exemple `/projects/507f1f77bcf86cd799439011`.
- `loading.js`, `error.js` et `not-found.js` sont les conventions de chargement et d’erreur du framework.

Les lectures dynamiques de session et de paramètres restent sous `Suspense` :
la configuration Next active Cache Components et la navigation instantanée.
Éviter de déplacer ces lectures hors des frontières existantes.

## Pages et fonctionnalités

| URL                     | Fonction                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `/`                     | Point d’entrée redirigeant vers la connexion.                                                 |
| `/connexion`            | Connexion ; un compte déjà connecté est envoyé au Dashboard.                                  |
| `/inscription`          | Création de compte avec email et mot de passe.                                                |
| `/dashboard`            | Tâches assignées : liste, Kanban mensuel, projets et statistiques personnelles.               |
| `/projects`             | Projets accessibles au compte et recherche par nom ou description.                            |
| `/projects/[projectId]` | Tâches du projet, recherche et filtres, commentaires, liste/calendrier et actions autorisées. |
| `/mon-compte`           | Nom, prénom, email et changement du mot de passe.                                             |
| URL inconnue            | Page 404 commune au design de l’application.                                                  |

La vue Liste classe les tâches par priorité `URGENT`, `HIGH`, `MEDIUM`, `LOW`,
puis par échéance. Le Kanban personnel présente les tâches dont l’échéance est
dans le mois sélectionné, hors tâches annulées. Les administrateurs peuvent
déplacer une tâche à la souris, la balayer horizontalement sur écran tactile ou
utiliser son sélecteur de statut au clavier. Un contributeur la consulte sans
pouvoir changer son statut.

Le calendrier propose les vues Jour, Semaine et Mois. Il affiche la période
entre la première affectation connue et l’échéance ; cette période n’est pas une
date de début planifiée. Sans affectation, ou si celle-ci est postérieure à
l’échéance, la tâche est placée au jour d’échéance avec une explication. Une tâche
sans échéance reste consultable dans la liste.

### Droits d’accès

| Action                                                          | Administrateur du projet    | Contributeur               | Non-membre |
| --------------------------------------------------------------- | --------------------------- | -------------------------- | ---------- |
| Consulter le projet, ses tâches et commentaires                 | Oui                         | Oui                        | Non        |
| Modifier/supprimer le projet, ajouter/retirer des contributeurs | Oui                         | Non                        | Non        |
| Créer/supprimer une tâche                                       | Oui                         | Oui                        | Non        |
| Modifier une tâche, sa priorité, ses assignations ou son statut | Oui                         | Non                        | Non        |
| Ajouter un commentaire                                          | Oui                         | Oui                        | Non        |
| Modifier un commentaire                                         | Seulement son propre texte  | Seulement son propre texte | Non        |
| Supprimer un commentaire                                        | Oui, y compris pour modérer | Seulement son propre texte | Non        |

Le rôle est rattaché au projet, pas au compte global. Le créateur est
administrateur ; un autre membre ayant le rôle `ADMIN` dispose aussi des droits
d’administration. L’interface masque les commandes indisponibles, mais le
backend reste l’autorité pour chaque opération.

Le backend conserve un champ `name`. Le formulaire de compte assemble les
champs sous la forme « Prénom Nom ». La relecture considère le premier mot comme
prénom et les mots suivants comme nom : les prénoms composés ne peuvent pas être
reconstitués de façon certaine sans faire évoluer ce contrat.

## Session et protection des données

- Le JWT est stocké dans `abricot_session`, cookie HttpOnly, SameSite=Lax, Secure en production.
- Le frontend ne reçoit pas de secret JWT. La signature et les droits sont vérifiés par le backend.
- Les écritures Next exigent une origine identique à celle du frontend et n’acceptent que les champs attendus.
- Les réponses privées du relais ne sont pas mises en cache par HTTP.
- Le JWT et les mots de passe ne sont pas conservés dans le stockage Web ni dans le store d’interface.
- La déconnexion retire le cookie, annule les lectures, vide le cache et réinitialise Zustand.
- Une réponse 401 est traitée par `useSessionError`. La session se termine avant le retour à la connexion.
- Le backend ne fournit ni refresh token ni révocation de JWT : un jeton déjà émis reste valide côté API jusqu’à son expiration.

## Gestion des données et de l’interface

| État               | Outil          | Exemples                                                                   |
| ------------------ | -------------- | -------------------------------------------------------------------------- |
| Données serveur    | TanStack Query | Profil, projets, tâches, commentaires, statistiques.                       |
| Interface partagée | Zustand        | Vue du Dashboard et ouverture de la création de projet.                    |
| Interface locale   | React          | Recherche, filtres, brouillons, ouverture des commentaires et formulaires. |

`ApplicationStateProvider` crée un QueryClient et un store par identité. Leurs
instances sont abandonnées au changement de compte ; aucun cache Query ou
Zustand n’est persisté dans `localStorage` ou `sessionStorage`.

Le délai de fraîcheur par défaut des lectures est de 60 secondes. Les erreurs
serveur peuvent être réessayées une fois ; les mutations ne sont pas réessayées
automatiquement. Les invalidations de cache après écriture mettent à jour les
écrans actifs et rendent les lectures inactives périmées.

`task-rules.js` contient les règles de titre, description, priorité, statut et
date. La validation du formulaire et celle du relais réutilisent ces règles,
avec leurs contrôles de sélection et d’identifiants. `comment-validation.js`
partage la limite des commentaires. Ces validations ne remplacent pas celles
qui sont exécutées dans Express.

## Synchronisation SSE

`ProjectSynchronization` ouvre un flux `/api/events/projects`. Next relaie
`GET /events/projects` avec l’authentification serveur, sans jeton dans l’URL.
Un événement de projet invalide le détail concerné, ses commentaires et les
vues du Dashboard. Les événements rapprochés sont regroupés sur 200 ms.

Il n’existe pas de polling périodique des ressources. La connexion est fermée
pour un onglet masqué, hors ligne, sans lecteur de projet actif, ou à la fin de
session. À la reconnexion, les données sont relues pour rattraper les changements.
Le backend envoie un maintien de connexion sans relecture des ressources.

Le transport backend est en mémoire et limité à une instance d’API. Il ne couvre
pas les modifications effectuées directement dans la base. Il ne résout pas les
éditions concurrentes d’un même champ : ce comportement reste celui de l’API.
Les exigences du proxy sont décrites dans [l’exploitation](exploitation.md).

## Relais HTTP disponibles

Dans ce tableau, `:projectId`, `:taskId` et `:commentId` désignent des identifiants
MongoDB. Les contrôles et les conversions se trouvent dans `src/lib/server/`.

| Route Next                                                                  | Fonction                                                            |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `POST /api/auth/register`, `POST /api/auth/login`                           | Inscription et connexion auprès d’Express.                          |
| `POST /api/auth/logout`                                                     | Suppression du cookie de session côté Next.                         |
| `GET/PUT /api/account/profile`                                              | Lecture et mise à jour du profil.                                   |
| `PUT /api/account/password`                                                 | Changement du mot de passe avec l’ancien mot de passe.              |
| `GET/POST /api/projects`                                                    | Liste des projets accessibles et création.                          |
| `GET/PUT/DELETE /api/projects/:projectId`                                   | Détail agrégé, modification et suppression du projet.               |
| `POST /api/projects/:projectId/tasks`                                       | Création de tâche.                                                  |
| `PUT/DELETE /api/projects/:projectId/tasks/:taskId`                         | Modification ou suppression de tâche.                               |
| `PATCH /api/projects/:projectId/tasks/:taskId`                              | Changement du seul statut, relayé en PUT côté backend.              |
| `GET/POST /api/projects/:projectId/tasks/:taskId/comments`                  | Lecture et ajout de commentaires.                                   |
| `GET/PUT/DELETE /api/projects/:projectId/tasks/:taskId/comments/:commentId` | Relecture, modification et suppression d’un commentaire.            |
| `GET /api/dashboard`                                                        | Tâches assignées et projets accessibles.                            |
| `GET /api/dashboard/projects`                                               | Projets avec des tâches assignées au compte.                        |
| `GET /api/dashboard/stats`                                                  | Compteurs personnels de l’API, indépendants du mois et des filtres. |
| `GET /api/users/search`                                                     | Liste paginée et recherche de collaborateurs.                       |
| `GET /api/events/projects`                                                  | Flux SSE authentifié.                                               |

Les réponses Express sont converties en objets publics adaptés aux composants.
Le contrat complet des routes Express se consulte dans le Swagger du backend.

## Composants et conventions de contribution

Réutiliser les primitives existantes (`Input`, `Link`, `Button`, `Tag`, `Chips`,
`UserIcon`, `Modal`) et les composants métier (`CardProject`, `TasksList`,
`Comments`) avant d’ajouter une nouvelle variante. Les modales de tâche et de
projet partagent `EntityForm` ; leurs effets réseau sont portés par les hooks
métier. Les dialogues natifs gèrent le focus et la touche Échap.

Le code reste en JavaScript ES2020, sans classes métier personnalisées ni
TypeScript. Les composants sont nommés en PascalCase, les utilitaires en
kebab-case, avec 2 espaces, apostrophes simples et sans points-virgules. Les
noms réservés de Next.js restent inchangés. ESLint, Prettier et `.editorconfig`
fournissent les contrôles du dépôt. Les commentaires techniques sont en anglais.

Le thème Tailwind est défini dans `src/styles/globals.css`. Les titres et textes
utilisent Manrope et Inter. Les toasts annoncent les opérations métier ; ils
s’affichent en bas à droite sur ordinateur et en haut sur petit écran.

Le responsive et l’accessibilité WCAG 2.1 AA sont des objectifs du projet, avec
labels, focus visible, navigation clavier et alternatives aux gestes. Cela ne
constitue pas une certification : compléter les tests par la recette manuelle.

## Limites fonctionnelles explicites

- IA : interfaces et callbacks présents, aucune API de génération raccordée.
- Mot de passe oublié : information d’indisponibilité, aucun parcours de réinitialisation backend.
- Aucun mécanisme de révocation ou de renouvellement automatique des jetons.
- Les droits d’administration et le changement de statut ne sont pas accordés aux contributeurs ordinaires.
- Aucun client de base de données dans le frontend, aucun export statique autonome de l’application connectée.
