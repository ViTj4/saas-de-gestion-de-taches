# Abricot — Frontend

Interface de gestion de projets et de tâches collaboratives, développée avec
Next.js App Router, React, JavaScript et Tailwind CSS. Ce dépôt contient
l’interface et son relais HTTP vers le backend Express. Les données sont
stockées par le backend dans MongoDB, jamais directement par le frontend.

## Lire la documentation

- **Installer et lancer l’application** : suivre ce README dans l’ordre.
- [Architecture et fonctionnement](docs/architecture.md) : dossiers, routes, session, données et synchronisation.
- [Vérifications et recette](docs/validation.md) : contrôles qualité et recette manuelle.
- [Exploitation et dépannage](docs/exploitation.md) : build, hébergement, proxy et résolution des problèmes.
- **Backend** : consulter le `README.md` du dossier backend livré, puis ses guides `docs/`.

## 1. Prérequis

| Outil                                            | Usage                                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Node.js 24 et npm                                | Installer les dépendances et exécuter Next.js. Environnement vérifié : Node 24.21.0, npm 12.2.0. |
| Git ou une archive de livraison                  | Récupérer les sources du frontend et la version correspondante du backend.                       |
| Docker Engine avec Compose v2, ou Docker Desktop | Démarrer le backend et MongoDB selon le parcours recommandé du backend.                          |
| Navigateur récent                                | Utiliser l’application et ses interactions clavier/tactiles.                                     |

Vérifier les outils dans un terminal :

```sh
node --version
npm --version
docker compose version
```

Le port 3000 doit être disponible pour le frontend. Le backend fourni utilise
le port 8000 et MongoDB le port 27017. Un accès réseau est nécessaire pour
installer les dépendances et pour télécharger Inter et Manrope au premier
build via `next/font/google` ; les polices sont ensuite servies par Next.js.

## 2. Récupérer les deux parties

Utiliser les sources frontend et backend de la même livraison. Le frontend
seul permet d’afficher les pages publiques mais pas d’utiliser les fonctions
connectées sans API.

Si la livraison est déjà disponible localement, ouvrir un terminal dans le
dossier frontend contenant ce fichier et `package.json`. Aucun nom ni emplacement
particulier de dossier n’est imposé.

Le dépôt frontend est [ViTj4/saas-de-gestion-de-taches](https://github.com/ViTj4/saas-de-gestion-de-taches).
Pour le récupérer depuis Git, utiliser le commit ou la branche indiqués lors de
la livraison :

```sh
git clone https://github.com/ViTj4/saas-de-gestion-de-taches.git
cd saas-de-gestion-de-taches
```

Le backend modifié est disponible dans le dépôt
[ViTj4/saas-de-gestion-de-taches-backend](https://github.com/ViTj4/saas-de-gestion-de-taches-backend).
Le récupérer dans un dossier distinct et suivre son README :

```sh
git clone https://github.com/ViTj4/saas-de-gestion-de-taches-backend.git
```

Utiliser les versions correspondantes des deux dépôts. Le dépôt OpenClassrooms
d’origine ne garantit pas la présence des adaptations attendues par ce frontend.

## 3. Démarrer le backend en premier

Dans un autre terminal, ouvrir le dossier backend livré et suivre son README :
création de son `.env` depuis `.env.example`, génération des secrets locaux,
puis démarrage de l’API et de MongoDB avec Docker Compose.

Après cette configuration, la commande de démarrage, **dans le dossier backend**, est :

```sh
docker compose up -d --build
docker compose ps -a
```

Le lancement en arrière-plan ne signifie pas que l’API est déjà prête. Attendre
que `mongodb-init` soit terminé en `Exited (0)` et que `backend` soit sain
(`healthy`). Le premier démarrage peut prendre plusieurs minutes. Si l’API ne
répond pas encore, consulter `docker compose logs --tail=80 backend`, laisser
l’initialisation se terminer, puis réessayer.

Vérifier ensuite que l’API répond :

```sh
curl http://localhost:8000/health
```

Sous Windows PowerShell, on peut utiliser à la place :

```powershell
Invoke-RestMethod http://localhost:8000/health
```

La documentation interactive de l’API se trouve sur
[http://localhost:8000/api-docs/](http://localhost:8000/api-docs/).
Le guide backend décrit également l’exécution de l’API avec Node sur l’hôte.
Ne pas lancer les deux modes simultanément sur le port 8000.

## 4. Installer et configurer le frontend

Toutes les commandes suivantes sont à exécuter à la racine du **frontend**.
Installer les versions verrouillées dans `package-lock.json` :

```sh
npm ci
```

Créer `.env.local` depuis le modèle versionné.

Sous PowerShell :

```powershell
Copy-Item .env.example .env.local
```

Sous macOS/Linux :

```sh
cp .env.example .env.local
```

Si `.env.local` existe déjà, le modifier plutôt que l’écraser. Son contenu pour
une API exécutée sur la même machine est :

```dotenv
BACKEND_URL=http://127.0.0.1:8000
```

| Variable      | Description                                                                                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BACKEND_URL` | Adresse joignable **depuis le serveur Next.js**. Utiliser l’origine de l’API, sans suffixe `/api` ou `/api-docs`. La valeur de repli du code est `http://127.0.0.1:8000`. |

Cette variable est réservée au serveur : ne pas la renommer en `NEXT_PUBLIC_BACKEND_URL`.
Le frontend n’a besoin ni de `DATABASE_URL` ni de `JWT_SECRET`. Les secrets Mongo
et JWT appartiennent au backend. `.env.local` est ignoré par Git.

## 5. Lancer l’interface

```sh
npm run dev
```

Ouvrir **[http://localhost:3000](http://localhost:3000)** et conserver ce terminal
ouvert. Utiliser cette même origine pendant les essais, sans alterner entre
`localhost` et `127.0.0.1`, car leurs cookies sont distincts.

Le point d’entrée est la connexion. Créer un compte via « Créer un compte »,
puis accéder au Dashboard. Aucune donnée ni aucun compte de démonstration
n’est requis. Un Dashboard vide après une première inscription est normal.

Pour choisir un autre port frontend :

```sh
npm run dev -- --port 3001
```

Après un changement de `.env.local`, arrêter Next avec `Ctrl+C`, puis le relancer.

## 6. Première utilisation

1. S’inscrire avec une adresse email et un mot de passe respectant l’aide du formulaire.
2. Dans le menu de l’avatar, ouvrir « Mon compte » pour compléter prénom et nom si souhaité.
3. Créer un projet avec un titre et une description. Les contributeurs doivent déjà avoir un compte ; leur liste peut être recherchée.
4. Ouvrir le projet, créer une tâche et l’assigner à un utilisateur du projet.
5. Retrouver les tâches assignées dans les vues Liste, Kanban et Projets du Dashboard.
6. Ajouter un commentaire, puis utiliser le menu de l’avatar pour se déconnecter.

Le créateur d’un projet en devient administrateur. Les contributeurs peuvent
créer et supprimer des tâches ; l’édition des tâches, les changements de statut
et l’administration du projet sont réservés aux administrateurs. Les droits
sont détaillés dans [l’architecture](docs/architecture.md#droits-daccès).

Le bouton IA ouvre les interfaces prévues par la maquette, mais aucune génération
n’est raccordée. Le lien « Mot de passe oublié » informe que la réinitialisation
n’est pas disponible : aucune API de réinitialisation n’existe dans cette livraison.

## 7. Commandes de travail

| Commande           | Fonction                                                 |
| ------------------ | -------------------------------------------------------- |
| `npm run dev`      | Démarrer le serveur de développement.                    |
| `npm run check`    | Vérifier ESLint et Prettier, sans modifier les fichiers. |
| `npm run lint:fix` | Appliquer les corrections automatiques ESLint.           |
| `npm run format`   | Appliquer Prettier.                                      |
| `npm run build`    | Compiler la version de production.                       |
| `npm start`        | Servir le dernier build, après `npm run build`.          |

Pour valider une reprise :

```sh
npm run check
npm run build
```

`npm start` n’est pas un remplacement de `npm run dev` pour modifier le code.
Le [guide d’exploitation](docs/exploitation.md) précise les contraintes HTTPS,
cookies et SSE pour une mise en ligne. Aucun hébergement ni déploiement
automatique n’est fourni par ce dépôt.

## Arrêter et reprendre

- Frontend : `Ctrl+C` dans le terminal qui exécute Next.js.
- Backend Docker : `docker compose stop` dans le dossier backend, puis `docker compose up -d` pour reprendre.
- Le volume MongoDB conserve les données. Ne pas supprimer ce volume pour simplement arrêter l’application.

En cas de difficulté, consulter [le dépannage](docs/exploitation.md#dépannage)
et commencer par vérifier que le backend répond sur `/health`.
