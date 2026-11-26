# Abricot — Gestion de tâches

Application Next.js 16 / React en JavaScript, avec App Router et Tailwind CSS 4.

## Démarrage

```bash
npm ci
npm run dev
```

L'application est disponible sur [http://localhost:3000](http://localhost:3000).

## Pages d'authentification

| URL            | Comportement                                                    |
| -------------- | --------------------------------------------------------------- |
| `/`            | Redirige vers `/connexion`, le point d'entrée de l'application. |
| `/connexion`   | Formulaire de connexion et lien vers l'inscription.             |
| `/inscription` | Formulaire d'inscription et lien vers la connexion.             |

Les deux pages partagent le même layout et les mêmes composants de formulaire.
Les photos de `public/images` et le logo de `public/logos` sont ceux des maquettes.
Les titres utilisent **Manrope, 700, 40 px, interligne 100 %, sans espacement ajouté**.
La police est chargée avec `next/font` et servie par l'application.

La connexion et l'inscription appellent désormais le backend Express. Définir
son adresse dans `.env.local` (exemple versionné : `.env.example`) :

```dotenv
BACKEND_URL=http://127.0.0.1:8000
```

Démarrer le backend avec sa base MongoDB, puis le frontend avec `npm run dev`.
`BACKEND_URL` est une variable serveur ; elle n'utilise pas le préfixe
`NEXT_PUBLIC_`. Le navigateur appelle seulement les routes Next.js :

| Route Next.js             | Opération backend           |
| ------------------------- | --------------------------- |
| `POST /api/auth/login`    | `POST /auth/login`          |
| `POST /api/auth/register` | `POST /auth/register`       |
| `POST /api/auth/logout`   | Suppression du cookie local |

Les identifiants sont transmis au backend depuis le serveur Next.js. Le JWT
renvoyé est conservé dans un cookie `abricot_session` **HttpOnly**, **SameSite=Lax**,
**Secure en production**, dont l'expiration suit celle du JWT. La production
requiert HTTPS. Aucun mot de passe n'est enregistré et aucun JWT n'est renvoyé
au JavaScript du navigateur ou stocké dans `localStorage` / `sessionStorage`.
Les requêtes de modification doivent avoir une origine identique à celle du
frontend ; les réponses d'authentification ne sont pas mises en cache.

Après une connexion ou une inscription réussie, une navigation complète ouvre
`/dashboard`. Une visite de `/connexion` ou `/inscription` avec une session valide
renvoie aussi vers le Dashboard. Les erreurs d'identifiants, d'email déjà utilisé,
de validation et d'indisponibilité sont affichées en français. La soumission est
verrouillée pendant la requête. Le bouton « Se déconnecter » du menu de compte supprime
le cookie et revient à la connexion.

L'inscription applique la règle effective du backend : au moins 8 caractères,
une majuscule, une minuscule, un chiffre et un caractère parmi `@$!%*?&`, avec
uniquement des lettres ASCII, chiffres et caractères de cette liste. Le champ
`name` est optionnel dans le validateur backend ; les deux champs de la maquette
suffisent. La connexion n'impose pas cette nouvelle règle aux anciens mots de passe.

Le serveur relit le cookie et appelle `GET /auth/profile` avec le jeton Bearer
pour vérifier sa signature et récupérer le profil. Les vérifications sont partagées
uniquement pendant le rendu de la requête en cours, sans cache commun aux utilisateurs.
Avec Cache Components, cette lecture dynamique est placée derrière `Suspense`.
Une session absente, expirée ou invalide redirige vers `/connexion` ; une panne de
l'API affiche l'état d'erreur avec possibilité de réessayer.

L'API ne fournit pas de refresh token ou de révocation : après expiration, il
faut se reconnecter. La déconnexion retire le cookie du navigateur ; la durée de
validité du JWT côté backend suit sa date d'expiration. La récupération d'un mot
de passe reste indisponible tant qu'aucune route backend ne la prend en charge.

## Dashboard

La route `/dashboard` présente le tableau de bord avec les vues **Liste** et
**Kanban**. Elle est protégée côté serveur dans le layout et dans la page : le
contenu n'est rendu qu'après validation du profil auprès du backend. Le nom et
les initiales proviennent du compte connecté. Sans nom enregistré, le menu
affiche l’abricot comme avatar par défaut.

Les tâches restent dans leur état vide jusqu'au raccordement des données de
Dashboard, sans projet ni tâche de démonstration. Le groupe `(application)`
partage le menu et le footer via `ApplicationLayout`. L'entrée « Projets » reste
désactivée jusqu'à la réalisation de sa route.

`Dashboard` reçoit `user`, `assignedTasks`, `onCreateProject` et `onViewTask`.
Le serveur devra fournir uniquement les tâches autorisées et assignées à
l'utilisateur connecté. Les actions sans callback affichent un message
explicite d'indisponibilité. Aucun écran de création ou de détail n'est ajouté.

- La vue Liste trie les tâches par priorité : `high`, `medium`, puis `low`.
  Les priorités absentes ou inconnues viennent ensuite ; l'ordre initial est
  conservé entre tâches de même priorité.
- La recherche porte sur le titre, la description et le nom du projet, sans
  distinguer majuscules et accents. Un résultat vide peut être réinitialisé.
- La vue Kanban présente toutes les tâches dans les colonnes « À faire »,
  « En cours » et « Terminées », avec des compteurs calculés. Leurs identifiants
  sont respectivement `todo`, `in-progress` et `done`, fournis dans `task.status.id`.
  Les autres propriétés de tâche restent celles documentées pour `TasksList`.
  Une tâche dont le statut est inconnu apparaît dans « Statut à préciser ».
- `KanbanBoard` réutilise `TasksList` et accepte des colonnes personnalisées via
  `statuses`. Le tableau s'empile sur petit écran et affiche trois colonnes
  à partir de 1 280 px, sans déplacement de tâches par glisser-déposer.
- La recherche est propre à la vue Liste. Elle est conservée lors d'une bascule
  mais ne filtre pas la vue Kanban, où aucun champ de recherche n'est affiché.

Les commandes Liste/Kanban sont des boutons de sélection accessibles au clavier.
Le changement de vue et le nombre de résultats sont annoncés aux lecteurs d'écran.
Le footer affiche automatiquement l'année courante.

## Structure

```text
public/
├── favicon.ico
├── fonts/
├── images/                   # connexion.jpg et register.jpg
├── logos/                    # Logos Abricot orange, noir et blanc
└── svg/                      # Icônes de la maquette
src/
├── app/
│   ├── layout.js             # Langue française, polices et lien d'évitement
│   ├── not-found.js
│   ├── api/auth/
│   │   ├── login/route.js
│   │   ├── register/route.js
│   │   └── logout/route.js
│   └── (routes)/
│       ├── page.js           # Redirection vers la connexion
│       ├── connexion/page.js
│       ├── inscription/page.js
│       ├── (application)/
│       │   ├── layout.js      # Menu et footer des pages de l'application
│       │   └── dashboard/page.js
│       ├── layout.js
│       ├── loading.js
│       ├── error.js
│       └── not-found.js
├── components/
│   ├── auth/
│   │   ├── AuthLayout.js
│   │   ├── AuthForm.js
│   │   ├── AuthLoading.jsx
│   │   ├── GuestOnly.jsx
│   │   ├── LogoutButton.jsx
│   │   └── ProtectedApplication.jsx
│   ├── dashboard/
│   │   └── Dashboard.jsx
│   ├── AIButton.jsx
│   ├── ApplicationLayout.jsx
│   ├── BrandLogo.jsx
│   ├── Button.jsx
│   ├── CardProject.jsx
│   ├── Chips.jsx
│   ├── CommentForm.jsx
│   ├── Comments.jsx
│   ├── Footer.jsx
│   ├── FormField.jsx          # Import compatible vers Input
│   ├── Icon.jsx
│   ├── IconButtons.jsx
│   ├── Input.jsx
│   ├── KanbanBoard.jsx
│   ├── Link.jsx
│   ├── Menu.jsx
│   ├── MenuItems.jsx
│   ├── NotFoundPage.jsx
│   ├── SelectableControl.jsx
│   ├── Tag.jsx
│   ├── TaskActions.jsx
│   ├── TaskItem.jsx
│   ├── TasksList.jsx
│   ├── TextLink.jsx           # Import compatible vers Link en format compact
│   ├── Toast.jsx
│   ├── ToastProvider.jsx
│   └── UserIcon.jsx
├── lib/
│   ├── server/               # Modules réservés au serveur Next.js
│   │   ├── backend-client.js
│   │   ├── auth-handlers.js
│   │   └── auth-session.js
│   ├── auth-validation.js    # Validation partagée des formulaires
│   ├── toast-navigation.js   # Messages après navigation complète
│   └── ...                   # Constantes et utilitaires
├── styles/globals.css        # Tailwind et variables du thème
└── types/index.js            # Types documentés avec JSDoc
```

L'alias `@/*` pointe vers `src/*`. Les variables locales restent à la racine dans
`.env.local`, ignoré par Git. Aucun client de base de données n'est encore configuré.

## Principes à respecter pour tout le projet

- Interface responsive sur ordinateurs, tablettes et mobiles, sans hauteur fixe
  qui empêcherait le défilement lorsque le contenu ou le zoom augmente.
- Objectif d'accessibilité **WCAG 2.1 niveau AA au minimum** : HTML sémantique,
  navigation clavier, focus visible, labels explicites, erreurs associées aux
  champs et annoncées, contrastes suffisants et contenu utilisable à 200 % de zoom.
- Code JavaScript lisible, fonctions nommées explicitement, composants réutilisables
  et commentaires limités aux décisions qui nécessitent une explication.
- Tailwind pour les styles, avec les couleurs et la typographie centralisées.

Sur les écrans d'authentification, la photo décorative occupe la partie droite à
partir de 768 px. Sur mobile, elle est masquée pour laisser toute la place au
formulaire. Les petits liens orange sont plus foncés que les titres pour garantir
leur contraste ; les bordures des champs restent visibles.
Ces choix ne remplacent pas un audit complet de conformité WCAG.

## Composants réutilisables

### AIButton

Le bouton rond d'assistance IA utilise `public/svg/starIcon.svg` pour ses deux
variantes : `primary` (orange, étoile blanche) et `secondary` (claire, étoile orange).
Le format par défaut mesure 80 × 80 px ; `size='compact'` utilise 48 × 48 px.

```jsx
import AIButton from '@/components/AIButton'

export default function AssistantActions() {
  return (
    <>
      <AIButton aria-label='Ouvrir l’assistant IA' />
      <AIButton variant='secondary' aria-label='Suggérer une tâche' />
      <AIButton size='compact' aria-label='Ouvrir l’assistant IA' disabled />
    </>
  )
}
```

Les attributs natifs du bouton sont transmis : `onClick`, `disabled`, `aria-pressed`,
`aria-expanded`, `aria-controls`, etc. Le type est `button` par défaut pour éviter
une soumission involontaire de formulaire. Adapter `aria-label` à l'action réelle.
Les deux variantes représentent des styles ; elles n'imposent aucun état activé
ou désactivé. Le comportement métier est fourni par le composant qui les utilise.

### Chips

Chaque instance représente un élément avec un libellé libre et une icône
facultative : `tasks`, `calendar`, `folder` ou `dashboard`. Les SVG proviennent de `public/svg`.
Les libellés utilisent **Inter, 400, 14 px** ; le texte peut revenir à la ligne.
La hauteur minimale est de 44 px, avec une largeur adaptée au contenu.

```jsx
import Chips from '@/components/Chips'

export default function NavigationPreview() {
  return (
    <nav aria-label='Espaces de travail'>
      <Chips icon='tasks' href='/tasks' isSelected>
        Mes tâches
      </Chips>
      <Chips icon='calendar' href='/kanban'>
        Kanban
      </Chips>
      <Chips icon='folder' href='/projects'>
        Mes projets
      </Chips>
    </nav>
  )
}
```

Ces destinations illustrent l'API du composant ; elles ne créent pas les futures
pages métier. Avec `href`, Chips utilise un lien Next.js. Sans `href`, il utilise
un bouton natif, de type `button` par défaut, qui transmet `onClick` et les autres
attributs natifs.

- `isSelected={false}` (par défaut) : fond blanc, élément inactif.
- `isSelected={true}` : fond pêche et fin liseré, élément actif. Le liseré permet
  d'identifier la sélection autrement que par la seule couleur.
- La page contrôle la sélection ; le composant expose `aria-pressed` pour un
  bouton et `aria-current='page'` pour le lien actif.
- `disabled` désactive le bouton ou rend le lien non interactif.
- `iconSize='large'` affiche une icône de 24 px, contre 16 px par défaut.
- Le libellé et les icônes restent séparés : les icônes sont décoratives pour les
  lecteurs d'écran. Le texte orange est foncé pour conserver le contraste requis
  à cette taille de police.

### Tag

`Tag.jsx` est une étiquette statique en Inter 14 px, de couleur `green`, `red`,
`yellow`, `blue`, `orange` ou `gray` (défaut). Le texte doit exprimer le sens de
l'étiquette sans dépendre de la couleur.

```jsx
import Tag from '@/components/Tag'

export default function TaskStatus() {
  return <Tag color='green'>Terminé</Tag>
}
```

Un libellé court comme « label » occupe 64 × 25 px. Les espacements sont de 4 px
verticalement et 16 px horizontalement, le rayon de 50 px. Largeur et hauteur
peuvent grandir pour un texte long ou agrandi. Les valeurs `top` et `left` de la
maquette relèvent du placement dans la future page, pas de l'étiquette elle-même.
Les couleurs de texte sont ajustées pour respecter le contraste AA.

### MenuItems

`MenuItems.jsx` représente un élément de navigation ou de sélection avec les
icônes `dashboard` et `folder`. `isSelected` contrôle le fond noir et les textes
et icônes blancs. Sans sélection, le fond reste blanc et le contenu orange.

```jsx
import MenuItems from '@/components/MenuItems'

export default function ProjectNavigation() {
  return (
    <MenuItems icon='folder' href='/projects' isSelected>
      Projets
    </MenuItems>
  )
}
```

Le composant prend la largeur de son conteneur et mesure au minimum 80 px de
haut. `size='compact'` utilise un format de 48 px minimum, intégré dans `Menu`.
Les liens Next.js sont utilisés avec `href`, sinon le composant est un bouton
natif. `disabled` et les états accessibles suivent le même contrat que `Chips`.
Leur gestion commune est isolée dans `SelectableControl.jsx`.

### IconButtons

`IconButtons.jsx` fournit `icon='back'` pour `leftArrow.svg` et `icon='more'` pour
`tripleDots.svg`. Le format par défaut est de 56 px ; `size='compact'` utilise
44 px. Le contour et l'icône deviennent orange au survol et au focus clavier.
Ce retour visuel ne crée pas une sélection persistante.

```jsx
import IconButtons from '@/components/IconButtons'

export default function ProjectOptions({ onOpenOptions }) {
  return (
    <IconButtons
      icon='more'
      aria-label='Options du projet'
      onClick={onOpenOptions}
    />
  )
}
```

Les noms accessibles par défaut sont « Retour » et « Plus d'options » ; ils
peuvent être précisés avec `aria-label`. Les SVG sont décoratifs. Les actions,
le retour dans l'historique et les éventuels menus contextuels sont fournis par
la page : le composant ne les déclenche pas seul. Il transmet les attributs
natifs comme `disabled`, `aria-expanded` ou `aria-controls`. Le type `button`
prévient une soumission accidentelle de formulaire.

### Menu, UserIcon et Footer

`Menu.jsx` compose le logo, les liens `MenuItems` et l'avatar utilisateur.
Les liens par défaut ciblent `/dashboard` et `/projects`. `ApplicationLayout`
l'utilise dans l'espace authentifié et désactive l'entrée Projets jusqu'à sa
réalisation. Il n'est pas ajouté aux pages de connexion ou d'inscription et
ne vérifie pas l'authentification à lui seul.

```jsx
import Menu from '@/components/Menu'
import Footer from '@/components/Footer'

export default function WorkspaceFrame({ children }) {
  return (
    <div className='flex min-h-dvh flex-col'>
      <Menu userName='Alice Dupont' activeItemId='dashboard' />
      <main id='main-content' className='flex-1'>
        {children}
      </main>
      <Footer />
    </div>
  )
}
```

- `items` personnalise les destinations : chaque entrée contient `id`, `label`,
  `href`, `icon` et éventuellement `disabled` ou `linkProps`.
- `activeItemId` contrôle le lien actif, annoncé par `aria-current`.
- `logoHref` et `logoLabel` personnalisent le lien du logo.
- Sur mobile, les liens passent sur une seconde ligne et peuvent revenir à la
  ligne ; ils restent accessibles sans menu caché.
- `userName` fournit le nom complet. Les initiales sont calculées depuis le
  premier et le dernier mot ; `userInitials` permet de les remplacer.
- Sans nom ni initiales fournis, le menu affiche `public/svg/abricot.svg` dans
  l'avatar à la place de la lettre U, avec le nom accessible « Compte utilisateur ».
- Dans `ApplicationLayout`, l’avatar ouvre `UserMenu` avec « Mon compte » et
  « Se déconnecter ». `Menu` accepte un slot `userControl` et conserve son avatar
  informatif par défaut et son callback `onUserClick` pour les autres usages.
- `userIconProps` transmet les options du composant `UserIcon` : `variant`, `size`,
  `aria-label`, `disabled` et autres attributs natifs.

`UserIcon.jsx` fonctionne aussi indépendamment du menu. Ses variantes sont
`secondary` (fond pêche, initiales sombres) et `primary` (fond orange, initiales
blanches). Ce fond orange est légèrement foncé pour garantir le contraste des
petites initiales blanches. Ses tailles sont `small` (48 px), `medium` (64 px, défaut) et `large`
(96 px). Les initiales visibles sont décoratives pour les lecteurs d'écran : le
nom complet et les initiales composent le nom accessible pour permettre aussi
la commande vocale. Sans nom disponible, le composant affiche `U` et annonce
« U — Compte utilisateur ». `fallback='logo'` remplace ce contenu par
l’abricot ; le menu utilise cette option par défaut.

`Footer.jsx` affiche le logo noir et `Abricot` suivi de l'année courante du
navigateur, actualisée au retour sur la fenêtre. L'année est déterminée après
hydratation pour éviter de figer une date dans le HTML prérendu. Une année
explicite peut être fournie avec `year` pour
une prévisualisation ou un contenu fixe. `brandName`, `children`, `className` et les
attributs natifs permettent de l'adapter. Il reste dans le flux de la page et
revient à la ligne lorsque l'espace disponible diminue.

`BrandLogo.jsx` conserve le logo orange de 253 px par défaut pour les écrans
existants. Il accepte `width`, `alt` et les variantes `brand`, `black`, `white`.

### Link, Button et Input

`Link.jsx` est un lien de navigation orange et souligné, noir au survol/focus et
gris lorsque `disabled` est activé. Le lien désactivé n'a ni destination active,
ni arrêt clavier, ni gestionnaire d'événement. `href`, `target`, `rel` et les
attributs accessibles sont transmis. `size='compact'` utilise un texte de 14 px,
contre 16 px par défaut. `TextLink.jsx` conserve l'ancien import en format compact.

`Button.jsx` propose le fond sombre normal, le fond plus foncé au survol et un
état désactivé réellement non interactif. Le focus utilise un fond blanc, un
contour orange et du texte orange. `isSelected` permet au parent de conserver
cet aspect et expose `aria-pressed` seulement lorsqu'une sélection est demandée.
`variant='link'` conserve les actions textuelles existantes comme le mot de passe
oublié. Le type par défaut reste `button` ; utiliser `type='submit'` dans un
formulaire. Les changements d'état sont immédiats pour conserver le contraste.

`Input.jsx` associe le label, le champ natif, l'aide et l'erreur. Il génère un
identifiant stable lorsque `id` n'est pas fourni. Les champs requis ont un
astérisque visible ; `aria-describedby` et `aria-invalid` sont associés au champ.
Il accepte les types texte, email, mot de passe et date, ainsi que `type='select'`.
Les valeurs contrôlées et non contrôlées ainsi que les événements natifs sont
transmis. `FormField.jsx` conserve l'ancien import vers ce composant.

```jsx
import Input from '@/components/Input'

export default function CategoryField() {
  return (
    <Input
      label='Catégorie'
      type='select'
      name='category'
      placeholder='Choisir une catégorie'
      options={[
        { value: 'design', label: 'Design' },
        { value: 'development', label: 'Développement' },
      ]}
    />
  )
}
```

- `options` contient des objets `{ value, label, disabled? }`.
- `multiple` sur un select utilise une liste native de choix multiples, avec les
  commandes clavier du navigateur. `value` ou `defaultValue` est alors un tableau.
- Pour le mode simple, `placeholder` ajoute une option vide. Il ne remplace pas
  le label, et les options à `value=''` doivent être réservées à cette option.
- `description` et `error` ajoutent des messages associés au champ.
- `disabled`, `readOnly`, `required`, `min`, `max`, `autoComplete` et autres
  attributs suivent le comportement HTML natif. `readOnly` concerne les champs
  input ; un select se désactive avec `disabled`.
- Le calendrier reste natif pour le clavier et les mobiles ; le SVG fourni sert
  d'indicateur sur les navigateurs compatibles. Le format de date et l'interface
  des listes peuvent varier selon le navigateur et le système.

Ces composants ne créent pas l'écran d'exemple d'échéance et d'assignation.
Les pages de connexion et d'inscription continuent d'utiliser les anciens imports
compatibles ; les titres en Manrope sont conservés.

### Comments, TasksList et CardProject

`Comments.jsx` affiche une collection `{ id, author: { id, name, initials? },
content, createdAt }`. `createdAt` est une date ISO avec fuseau, par exemple
`2026-03-23T10:20:00Z`. Le contenu est rendu comme du texte, avec ses retours à
la ligne. Les dates utilisent `fr-FR` et `Europe/Paris` par défaut ; `locale` et
`timeZone` permettent de les adapter sans dépendre des réglages du navigateur.

Avec `currentUser`, le composant ajoute `CommentForm.jsx`. `onSubmit(content)`
reçoit le texte sans espaces superflus en début/fin et peut retourner une Promise.
Le parent enregistre le commentaire et met à jour `comments`. Une erreur doit
rejeter la Promise : le brouillon est alors conservé, une erreur générique est
annoncée et l'utilisateur peut réessayer. L'envoi est bloqué pour un texte vide
ou pendant une soumission. Sans callback, le formulaire indique son indisponibilité.
`showComposer`, `disabled`, `emptyMessage` et `className` adaptent l'affichage.
`CommentForm` est aussi utilisable seul, avec `label`, `placeholder` et `maxLength`.

`TasksList.jsx` affiche un tableau de tâches à identifiant unique. Chaque tâche
utilise `{ id, title, description?, status?: { label, color }, projectName?,
dueDate?, assignees?, comments?, href? }`. Une échéance utilise `YYYY-MM-DD` ;
les personnes assignées utilisent `{ id, name, initials? }`.

- `variant='compact'` : résumé, statut, projet, échéance, nombre de commentaires
  et action « Voir ». Le format s'adapte à la largeur disponible.
- `variant='detailed'` : échéance, personnes assignées, actions et commentaires
  dépliables avec un bouton annonçant son état ouvert/fermé.
- `variant='minimal'` : titre, description et actions visibles directement.

`onViewTask(task)`, `onEditTask(task)` et `onDeleteTask(task)` transmettent des
intentions au parent ; il décide de la navigation, de l'édition et de la confirmation
éventuelle d'une suppression. Le bouton « … » ouvre les actions « Modifier » et
« Supprimer », avec navigation Tab, fermeture par Échap ou clic extérieur et
retour du focus. Les actions sans callback sont désactivées. `href` remplace
l'action « Voir » par un lien Next.js. `onCommentSubmit(taskId, content)` suit
le même contrat asynchrone que `Comments.onSubmit`.

`TaskItem.jsx` permet d'utiliser une tâche isolée, avec les mêmes variantes et
les callbacks `onView`, `onEdit`, `onDelete`, `onCommentSubmit`.
`defaultCommentsOpen` définit l'état initial des commentaires. `headingLevel`
adapte le niveau du titre de chaque tâche à son contexte (3 par défaut).

`CardProject.jsx` accepte `title`, `description`, `completedTaskCount`,
`totalTaskCount`, `members` et `ownerId`. La progression est calculée à partir
des compteurs et exposée par un élément HTML `progress` nommé. Les compteurs
invalides ou négatifs sont ramenés à zéro et les tâches terminées ne dépassent
pas le total. Sans tâche, la progression vaut 0 %. Les membres utilisent
`{ id, name, initials? }` ; le propriétaire est placé en premier et identifié
par son libellé. Le titre devient un lien Next.js si `href` est fourni.
`headingLevel` vaut 2 par défaut.

Les cartes restent dans le flux, avec des textes et équipes qui peuvent revenir
à la ligne. `Icon.jsx` mutualise les icônes décoratives et réutilise les SVG de
calendrier et de dossier existants. `UserIcon` ajoute la taille `extra-small`
(32 px, au moins 44 px lorsqu'il est interactif) et la variante grise `neutral`,
sans modifier ses formats précédents.

## Notifications et page 404

`ToastProvider.jsx` est installé dans le layout racine et partage les notifications
sur toutes les pages. Les composants clients utilisent `useToast()` :

```jsx
import Button from '@/components/Button'
import { useToast } from '@/components/ToastProvider'

export default function FeatureNotice() {
  const { notify } = useToast()
  return (
    <Button
      onClick={() =>
        notify({
          type: 'info',
          message: 'Cette fonctionnalité sera disponible prochainement.',
        })
      }
    >
      Créer un projet
    </Button>
  )
}
```

`notify` renvoie un identifiant utilisable avec `dismiss(id)`. Un succès est
annoncé après confirmation effective de l'opération.

Les notifications concernent les opérations métier : connexion, inscription,
déconnexion, validation, commentaires, échecs des actions et fonctionnalités en
attente. Les changements Liste/Kanban et les recherches ne produisent pas de toast.
Les callbacks qui ouvrent un formulaire ou une confirmation n'annoncent pas à eux
seuls une modification ou une suppression réussie : le parent annonce le résultat
après confirmation métier.

| Type      | Fond      | Accent et icône                |
| --------- | --------- | ------------------------------ |
| `success` | `#F1FFF7` | `#27AE60` et `checkCircle.svg` |
| `info`    | `#E0ECFF` | `#3B82F6` et `infoCircle.svg`  |
| `error`   | `#FFE0E0` | `#EF4444` et `errorCircle.svg` |

Le texte reste foncé pour respecter le contraste. Un titre explicite accompagne
la couleur et l'icône. Les messages d'erreur restent aussi associés aux champs
concernés, et les brouillons sont conservés en cas d'échec.

- À partir de 1 280 px, les toasts se trouvent en bas à droite et glissent de la
  droite vers la gauche, avec un espace pour les actions du footer. Sur mobile et
  tablette, ils se trouvent en haut et
  glissent de haut en bas. Les zones de sécurité des appareils sont prises en compte.
- Les animations durent 240 ms, sans fondu qui réduirait le contraste. Elles sont
  désactivées avec `prefers-reduced-motion`.
- Succès et informations disparaissent après 6 secondes. `duration` personnalise
  ce délai en millisecondes ; `0` conserve le message. Le délai est suspendu au
  survol, au focus et lorsque la page est inactive.
- Les erreurs n'ont pas de délai automatique. Chaque toast possède un bouton de
  fermeture accessible au clavier, avec retour du focus vers son déclencheur ou
  vers le contenu principal. Une erreur de page disparaît lorsque cette page est quittée.
- Les messages identiques remplacent la notification précédente. Une longue pile
  reste consultable par défilement dans la zone de notifications.
- Les succès et informations sont annoncés poliment, les erreurs avec une alerte.
  L'apparition ne déplace pas le focus et n'ajoute pas une seconde annonce aux
  mêmes messages de formulaire.

`notifyOnNextPage({ type, message })` conserve uniquement un message d'affichage
dans `sessionStorage` pour une navigation complète, puis le consomme et le supprime
après hydratation. Il sert aux confirmations de connexion, d'inscription et de
déconnexion. Aucun identifiant ni jeton n'est concerné. Si ce stockage est bloqué,
la notification est affichée immédiatement et la navigation reste possible.

`NotFoundPage.jsx` centralise la présentation 404 : logo Abricot, fond de
l'application, numéro 404 orange, abricot, explication, lien de retour et footer.
Les deux fichiers `not-found.js` réexportent ce même contenu. Les URL inconnues
conservent le statut HTTP 404 et le référencement `noindex` ; le lien de retour
passe par l'accueil, qui oriente ensuite selon la session. Le composant d'erreur
existant annonce aussi les échecs et la relance du chargement.

## Fenêtres modales

Les six interfaces sont dans `src/components/Modals` : `CreateTask`, `UpdateTask`,
`CreateProject`, `UpdateProject`, `CreateAiTask` et `AiTasksList`.

`Modal` utilise un élément `dialog` natif : arrière-plan inerte, focus contenu,
fermeture par Échap, croix ou clic sur l’arrière-plan et restitution du focus au
contrôle d’ouverture. Le titre reçoit le focus à l’ouverture ; le contenu défile
lorsqu’il dépasse la hauteur disponible. Fermer une modale abandonne son brouillon.
Les formulaires sont réinitialisés à chaque ouverture.

`EntityForm` partage les champs de création et de modification. `MultiSelect`
utilise un bouton de dépliage et des cases à cocher natives pour sélectionner les
collaborateurs sans raccourcis clavier propres aux listes de bureau. Le statut
repose sur un groupe de boutons radio, dont la sélection reste identifiable sans
la couleur. Les champs requis sont validés et associés à leurs messages.
L’enregistrement d’une modification reste désactivé tant que les valeurs n’ont pas
changé. Les dates passées restent autorisées pour éditer une tâche en retard.

Ces composants fournissent uniquement des interfaces et des callbacks : ils
n’appellent aucune API. Sans callback, l’action correspondante est désactivée et
une explication est affichée. Ils nécessitent le `ToastProvider` déjà installé à
la racine de l’application. Aucun nouvel écran ou déclencheur de page n’est ajouté.

| Propriété                        | Contrat                                                                                                                                |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `isOpen`, `onClose`              | Ouverture contrôlée par le parent ; `onClose` est requis pour une modale ouverte.                                                      |
| `collaborators`                  | Tableau `{ id, name }`, avec un identifiant unique ; `email` sert de libellé de secours.                                               |
| `initialValues`                  | Valeurs initiales facultatives pour `CreateTask` et `CreateProject`.                                                                   |
| `task`, `project`                | Objet initial de `UpdateTask` ou `UpdateProject` ; un nouvel identifiant réinitialise le formulaire.                                   |
| `onSubmit(values, { signal })`   | Sauvegarde d’un formulaire ou d’un lot. Une promesse rejetée signale l’échec ; une résolution confirme l’opération et ferme la modale. |
| `onGenerate(prompt, { signal })` | Génération de propositions pour `CreateAiTask` et `AiTasksList` ; doit résoudre un tableau non vide de tâches valides.                 |
| `initialTasks`                   | Propositions initiales de `AiTasksList`, copiées sans modifier le tableau reçu.                                                        |

Les tâches transmises au callback ont les champs `title`, `description`, `dueDate`
(date `YYYY-MM-DD`), `assigneeIds` (identifiants sous forme de chaînes) et `statusId`
(`todo`, `in-progress` ou `done`). Les projets ont `title`, `description` et
`contributorIds`. L’identifiant de l’entité à modifier reste connu du parent ; les
callbacks de mise à jour peuvent le capturer dans leur closure. Les sélections
sont facultatives ; titre et description sont requis, ainsi que l’échéance d’une
tâche créée ou modifiée manuellement.

`CreateAiTask` passe automatiquement à `AiTasksList` après une génération valide.
Les propositions IA peuvent omettre l’échéance et les personnes assignées. Leur
validation vérifie les champs reçus avant de les afficher. La liste réutilise
`TasksList` dans sa variante minimale : retrait local, modification dans la même
fenêtre, annulation de la modification et ajout groupé. Une nouvelle génération
complète la liste existante sans écraser les propositions déjà révisées. Les
propositions ne sont transmises au callback de sauvegarde qu’au clic sur
« Ajouter les tâches ». La validation frontend devra être répétée côté backend.

Les callbacks reçoivent un `AbortSignal` : fermer la fenêtre annule les traitements
qui le respectent et ignore les résultats tardifs. Une annulation ne garantit pas
l’annulation d’une opération déjà effectuée côté serveur. Les doubles soumissions
sont bloquées et un échec conserve la saisie. Les erreurs restent visibles dans
la modale ; les opérations déclenchent aussi les notifications métier existantes.

Exemple d’utilisation dans un composant client :

```jsx
'use client'

import { useState } from 'react'
import Button from '@/components/Button'
import CreateProject from '@/components/Modals/CreateProject'

export default function ProjectActions({ collaborators, onCreateProject }) {
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setIsCreateOpen(true)}>Créer un projet</Button>
      <CreateProject
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        collaborators={collaborators}
        onSubmit={onCreateProject}
      />
    </>
  )
}
```

## Compte utilisateur

La route protégée `/mon-compte` est accessible depuis le menu de l’avatar. Le menu
utilise des liens et boutons natifs : Tab, fermeture par Échap avec retour du focus,
fermeture au clic extérieur et à la sortie du focus. La déconnexion a été déplacée
du footer vers ce menu. Le footer conserve son logo et son année automatique.

`Account.jsx` affiche Nom, Prénom et Email. Le backend conserve un seul champ
`name` : le frontend assemble **Prénom Nom** lors de l’enregistrement. Pour
préremplir une valeur existante, le premier mot est proposé comme prénom et le
reste comme nom ; tous les mots sont conservés. Cette séparation reste à vérifier
par l’utilisateur pour les prénoms composés, qui sont ambigus dans un champ unique.
Aucune migration de données ou modification du backend n’est effectuée.

Seuls les champs modifiés sont envoyés. Les noms composés restent éditables et
les noms ne sont jamais découpés avant le transport vers le backend. Les mises à
jour du profil actualisent aussi l’avatar et le nom dans la navigation.

Le changement de mot de passe dispose d’un formulaire dédié, avec mot de passe
actuel, nouveau mot de passe et confirmation. Le mot de passe existant n’est jamais
chargé ni prérempli. La politique reprend celle du backend ; les champs sont vidés
après succès. Un ancien mot de passe incorrect conserve la session ouverte.

`PUT /api/account/profile` et `PUT /api/account/password` relaient les routes
`PUT /auth/profile` et `PUT /auth/password`. Les routes vérifient l’origine, le type
JSON, la présence du cookie de session et la validité des champs. Le backend reste
responsable de vérifier la signature du jeton et les autorisations. Le jeton et
les champs privés ne sont jamais renvoyés au navigateur. Les messages d’erreur
restent associés aux champs ; succès, erreurs et expiration de session utilisent
les notifications existantes. Les formulaires empêchent les doubles soumissions.

## Qualité et formatage

| Commande               | Usage                                                                 |
| ---------------------- | --------------------------------------------------------------------- |
| `npm run lint`         | Vérifier les règles Next.js, React et React Hooks sans avertissement. |
| `npm run lint:fix`     | Appliquer les corrections ESLint disponibles.                         |
| `npm run format`       | Formater les fichiers avec Prettier.                                  |
| `npm run format:check` | Vérifier le formatage sans modifier les fichiers.                     |
| `npm run check`        | Exécuter les contrôles ESLint et Prettier.                            |
| `npm run build`        | Compiler pour la production.                                          |
| `npm start`            | Démarrer le serveur de production après un build.                     |

La configuration ESLint est alignée sur Next.js 16.4.5. `eslint-config-prettier`
prévient les conflits de formatage. Prettier impose 2 espaces, des apostrophes
simples en JavaScript et JSX, aucune terminaison par point-virgule et des fins de
ligne LF. Les template literals servent à l'interpolation et aux chaînes qui le
nécessitent. `.editorconfig` partage les conventions d'indentation et de fins de
ligne avec les éditeurs. Le code JavaScript cible ECMAScript 2020 au maximum. Les sorties générées, `package-lock.json` et les
fichiers d'environnement sont exclus du formatage.

Dans VS Code, installer les extensions recommandées **ESLint** et **Prettier**.
Les réglages du projet activent le formatage et les corrections ESLint lors d'un
enregistrement explicite.
