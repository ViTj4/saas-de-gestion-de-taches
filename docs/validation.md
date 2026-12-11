# Vérifications et recette

[Retour au README](../README.md)

## Contrôles qualité du frontend

Depuis le dossier frontend :

```sh
npm run check
npm run build
```

| Contrôle        | Ce qu’il vérifie                                  | Dépendances d’exécution                                                     |
| --------------- | ------------------------------------------------- | --------------------------------------------------------------------------- |
| `npm run check` | ESLint, règles React/Next et formatage Prettier.  | Dépendances installées avec `npm ci`.                                       |
| `npm run build` | Compilation des pages, composants et routes Next. | Dépendances et accès réseau pour les polices si elles ne sont pas en cache. |

Ces contrôles ne pilotent pas un navigateur et ne prouvent pas à eux seuls le bon
fonctionnement de l’API, de MongoDB, du proxy ou de l’accessibilité de tous les
écrans. Compléter ces vérifications par la recette manuelle ci-dessous.
Les tests backend se lancent séparément selon son README.

## Préparer une recette complète

Utiliser une base de développement ou de recette, pas des données de production.
Démarrer les deux applications selon leurs README. Préparer deux comptes par
l’interface d’inscription, puis utiliser deux profils de navigateur ou une
fenêtre normale et une fenêtre privée pour garder deux sessions distinctes.

On les désigne ici par **A** et **B**. Aucun compte de test ni mot de passe n’est
fourni dans la documentation. Créer ses propres identifiants pour la recette.
L’API actuelle ne fournit pas de suppression de compte : ces utilisateurs
resteront dans la base de recette après suppression des projets créés.

## Parcours à vérifier

| Étape                    | Manipulation                                                                                                    | Résultat attendu                                                                                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Connexion et inscription | Inscrire A, se déconnecter, puis le reconnecter. Tester aussi un mauvais mot de passe et un email déjà inscrit. | Dashboard après succès, erreur lisible sans perdre inutilement le formulaire après échec.                                                                        |
| Protection des pages     | Ouvrir `/dashboard` et `/projects` sans session.                                                                | Retour à la connexion ; aucune donnée d’un autre compte affichée.                                                                                                |
| Profil                   | Modifier prénom, nom, email, puis changer le mot de passe avec l’ancien.                                        | Informations réactualisées ; connexion possible avec les nouvelles valeurs.                                                                                      |
| État vide                | Ouvrir le Dashboard d’un compte sans tâche assignée.                                                            | Messages d’état vide, pas de fausses données.                                                                                                                    |
| Projet                   | A crée un projet et ajoute B parmi les contributeurs.                                                           | Le projet apparaît dans la liste des deux comptes ; A dispose des commandes d’administration.                                                                    |
| Droits                   | B ouvre le même projet. A retire ensuite B du projet.                                                           | B peut initialement créer/supprimer une tâche, mais pas modifier le projet ou une tâche. Après retrait, l’accès au projet est refusé. Réajouter B pour la suite. |
| Tâche                    | A crée une tâche, l’assigne à A et B, définit priorité et échéance, puis modifie son texte.                     | Données enregistrées ; tâche disponible dans la liste du projet et les Dashboard concernés.                                                                      |
| Vues personnelles        | Passer entre Liste, Kanban et Projets, rechercher une tâche, changer le mois du Kanban.                         | Résultats limités au compte et au mois approprié ; ordre par priorité puis échéance.                                                                             |
| Statut                   | A déplace sa tâche dans le Kanban, puis utilise le sélecteur au clavier.                                        | Statut enregistré, toast, mise à jour dans la seconde session. Les mêmes commandes sont indisponibles pour B contributeur.                                       |
| Commentaires             | B commente, modifie son texte ; A supprime ce commentaire après confirmation.                                   | Modification réservée à l’auteur ; suppression possible par l’auteur ou l’administrateur.                                                                        |
| Calendrier               | Ouvrir le calendrier du projet et naviguer Jour/Semaine/Mois.                                                   | Tâches positionnées selon affectation/échéance ; accès au détail et état cohérent avec la liste.                                                                 |
| Synchronisation          | Garder les deux onglets visibles, modifier un projet ou une tâche dans A. Masquer puis réafficher B.            | Actualisation sans rechargement manuel ; rattrapage au retour de l’onglet.                                                                                       |
| Erreurs                  | Arrêter l’API de recette, tenter une lecture ou une écriture, puis la relancer.                                 | Message d’erreur et possibilité de réessayer ; brouillon conservé pour un commentaire non enregistré.                                                            |
| Suppression              | Annuler puis confirmer la suppression d’une tâche et d’un projet de recette.                                    | Annuler ne modifie rien ; confirmer retire les données et actualise les vues.                                                                                    |
| Déconnexion              | Déconnecter A, puis connecter B dans ce même profil de navigateur.                                              | Aucun cache de données ou choix d’interface privé de A réutilisé pour B.                                                                                         |
| Route inconnue           | Ouvrir une URL inexistante.                                                                                     | Page 404 de l’application avec navigation de retour.                                                                                                             |

À la fin, supprimer uniquement les projets créés pour la recette via les
commandes normales de l’application. Ne pas lancer le seed backend pour nettoyer
quelques données : son comportement est destructif pour l’ensemble de la base ciblée.

## Responsive et accessibilité

Vérifier au minimum :

- Écrans de 320 px, tablette et ordinateur ; absence de débordement horizontal non prévu.
- Zoom du navigateur à 200 %, contenus et noms longs.
- Navigation au clavier : Tab, Maj+Tab, Entrée/Espace et Échap dans les dialogues.
- Focus visible, libellés de champs et association des erreurs aux champs concernés.
- Retour du focus après fermeture d’une modale ; absence d’accès au contenu derrière une modale ouverte.
- Sélection des dates et collaborateurs au clavier.
- Alternative au glisser-déposer avec le sélecteur de statut ; défilement vertical et zoom conservés sur mobile.
- Annonce des erreurs, chargements et toasts avec un lecteur d’écran.
- Contrastes et distinction des statuts par texte, pas uniquement par couleur.

L’objectif est WCAG 2.1 AA. Un contrôle automatique et une liste de vérifications
ne constituent pas une certification de conformité complète.

## Avant une remise ou une mise en ligne

1. Consigner le commit ou la version frontend et backend remis ensemble.
2. Vérifier les liens de documentation et fournir le modèle `.env.example` de chaque dépôt, sans secrets réels.
3. Rejouer les commandes automatiques sur les sources livrées et la recette sur une base dédiée.
4. Vérifier la connexion, la déconnexion et le SSE derrière l’infrastructure réellement utilisée.
5. Documenter les limites IA, réinitialisation du mot de passe et déploiement mono-instance du SSE.
6. Vérifier la récupération de la version modifiée depuis [le dépôt backend](https://github.com/ViTj4/saas-de-gestion-de-taches-backend) ; ne pas lui substituer le dépôt OpenClassrooms d’origine.
