# Abricot

Application de gestion de projets et de tâches développée avec Next.js et JavaScript.

## Démarrage

```bash
npm install
npm run dev
```

L'accueil dirige vers la connexion. Les formulaires d'authentification seront raccordés au backend dans une étape dédiée.

## Qualité

Le JavaScript cible ECMAScript 2020, sans classes. Prettier utilise deux espaces, des apostrophes simples et aucune terminaison par point-virgule. Les composants utilisent PascalCase ; les utilitaires utilisent kebab-case.

- `npm run check` vérifie ESLint et Prettier.
- `npm run build` compile l'application.

Les interfaces doivent être responsive et respecter les principes WCAG 2.1 AA.

## AIButton et Chips

Composants génériques avec contrôles natifs, états sélectionnés et navigation au clavier. La police Inter et les variables du thème sont partagées.

## Boutons, liens et champs

Button, Link, Input et FormField partagent les états de focus, les libellés et les messages associés. Input prend en charge le texte, la date et les sélections simple et multiple.

## Tags et contrôles de navigation

Tag propose six couleurs. MenuItems et IconButtons exposent des états actifs, désactivés et des noms accessibles.

## Menu, avatar et footer

Menu compose les contrôles de navigation et UserIcon. Le footer affiche automatiquement l’année courante. Les logos sont déclinés selon leur contexte.

## Commentaires, tâches et projets

Comments et CommentForm gèrent la présentation et les retours du callback de sauvegarde. TasksList et TaskItem partagent les variantes de tâches et les actions Modifier/Supprimer. CardProject calcule et annonce la progression du projet.

## Structure

Les composants, la route API d’exemple et les illustrations Next.js inutilisés ont été retirés. Les composants réutilisables sont regroupés dans src/components, les fonctions dans src/lib et les routes dans src/app.

## Dashboard

Le Dashboard propose les vues Liste et Kanban, le tri par priorité, la recherche et des états vides sans données fictives. Les opérations de création et de consultation acceptent des callbacks pour les écrans à venir. La protection de cette route est ajoutée avec l’authentification.

## Authentification backend

Les routes API Next.js assurent l’inscription, la connexion et la déconnexion via le backend. La session repose sur des cookies HttpOnly et les gardes serveur protègent le Dashboard. Copier .env.example vers .env.local pour configurer BACKEND_URL. Les tokens restent côté serveur et ne sont jamais exposés au JavaScript du navigateur.

## Avatar par défaut

Lorsque le profil ne fournit ni nom ni initiales, le menu affiche le pictogramme abricot extrait du logo. Les avatars nommés conservent leurs initiales et leur libellé accessible.

## Notifications

Les opérations métier émettent des notifications de succès, d’erreur ou d’information. Sur desktop elles entrent depuis la droite en bas de l’écran ; sur mobile et tablette elles descendent depuis le haut. Les annonces accessibles, la réduction des animations et la navigation entre pages sont prises en charge.
