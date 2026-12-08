# Admin en lecture seule

**But** : le backoffice `/admin` sert de vitrine (montrer comment le site est piloté), donc tout le monde peut le parcourir. Seul l'administrateur (`ADMIN_EMAIL`, adresse vérifiée par Auth0 : `email_verified`) peut modifier quoi que ce soit. Les inscriptions doivent rester désactivées sur la connexion Auth0 (« Disable Sign Ups »).

## Deux verrous

1. **Serveur — le vrai verrou.** Toute route `server/api/admin/**` appelle `await requireAdminWrite(event)` en premier (garanti par `tests/unit/apiGuards.test.ts`). Un visiteur, ou un compte Auth0 qui n'est pas `ADMIN_EMAIL`, reçoit 401/403 quoi que fasse le navigateur. Les lectures `GET /api/admin/*` restent réservées à l'admin : un visiteur lit les routes publiques (`/api/projects`, `/api/carnet`, `/api/ai-tools`, `/api/profile`), qui exposent déjà ces données sur le site. Rien de nouveau n'est rendu public.
2. **Interface — le confort.** Elle n'affiche que ce que le visiteur a le droit de faire.

## Qui est admin ?

- `middleware/admin.ts` ne force plus la connexion. Il récupère une éventuelle session Auth0 (`checkSession`, qui revient tout de suite sans cookie de session), puis `useAdminSession().refreshRole()`.
- `refreshRole` appelle `GET /api/auth/role` avec le jeton d'identité, une seule fois par jeton. Le serveur répond `admin` ou `lecteur` (`isAdminRequest` dans `server/utils/requireAuth.ts` : même comparaison exacte que `requireAdminWrite`, mais ne lève jamais). L'e-mail admin n'est jamais envoyé au navigateur.
- Bouton « Connexion admin » dans la barre latérale (ou `/admin/login`) ; « Déconnexion » seulement si une session existe.

## Ce que voit un visiteur

| Écran | Visiteur | Admin |
|---|---|---|
| Toutes les pages | bandeau « Mode démo, lecture seule » | — |
| Listes (Projets, Carnet, Outils IA) | lien « Consulter » (cible 44 px) | Modifier / Supprimer / Importer / Nouveau |
| Fiche (`…/[id]/edit`) | titre « Consulter … », formulaire désactivé | « Modifier … », formulaire actif |
| Profil | formulaire désactivé | formulaire actif |
| `…/new` | renvoyé vers la liste | formulaire de création |

## Formulaires

Chaque `components/admin/*Form.vue` accepte `readonly`. Le contenu est enveloppé dans `<fieldset class="admin-form-body" :disabled="readonly">` : tous les champs, boutons IA, suggestions de photos et envois de fichiers sont inactifs d'un coup, le bouton Enregistrer est retiré et `onSubmit` sort immédiatement. Dans `main.css`, `.admin-form-body:disabled` garde les valeurs en `--color-text` (le gris « désactivé » du navigateur passerait sous 4,5:1). Un nouveau formulaire admin doit suivre le même modèle.

## Tests

- `tests/unit/requireAuth.test.ts` : `isAdminRequest` (sans jeton, jeton invalide, autre compte, admin, `ADMIN_EMAIL` vide) et refus d'une adresse non vérifiée.
- `tests/e2e/admin.spec.ts` : bandeau visible, aucune action d'écriture, `*/new` redirigé, champs du profil désactivés, `/api/auth/role` = `lecteur` sans jeton.
- `tests/e2e/api.spec.ts` : chaque route d'écriture refuse un appel sans jeton.

## Dette d'accessibilité connue (antérieure, admin jamais audité tant qu'il était privé)

Relevée par axe le 2026-10-14, à traiter dans une branche dédiée : pas de `<title>` propre aux pages admin, (corrigé le 22/11/2026 : `<label>` reliés à leurs champs dans tous les formulaires `components/admin/*Form.vue`), contraste du lien actif de la barre latérale (clair) et des encadrés d'erreur rouges (couleur brute `red`), bouton de `/admin/login` en sombre.

## Bandeau « Mode démo, lecture seule » (01/12/2026)

Le bandeau des visiteurs (`layouts/admin.vue`, `section` nommée par son titre `#demo-title`) remplace « Visite en lecture seule ». Il dit au client ce qu'il regarde et quoi tester :

> **Mode démo, lecture seule.** Vous parcourez le back-office qui fait vivre ce site : tout se consulte, rien ne se modifie.
> À regarder : l'accessibilité des formulaires. Tout se parcourt au clavier (Tab, Maj+Tab, Entrée), avec un focus toujours visible ; chaque champ a une étiquette reliée, lue par les lecteurs d'écran. Critères RGAA travaillés ici : 11.1 et 11.2 (étiquettes des champs), 11.5 et 11.6 (champs regroupés et légendés), 7.5 (messages d'envoi annoncés), 10.7 (focus visible).

Règle : ne citer que des critères réellement travaillés dans le code (vérifié le 01/12/2026 : 30 `<label for>` dans `ProjectForm.vue`, 8 `role="group"` et 15 `<legend>` dans les formulaires admin, `role="status"` / `role="alert"` dans `FileUpload.vue`, `:focus-visible` global dans `main.css`) ; jamais « conforme » (aucun audit certifié). Si un critère change, mettre à jour le bandeau. Vouvoiement : le bandeau s'adresse au client.

Vérifié : rendu 1440 px (jour) et 390 px (nuit), contraste du texte élevé dans les deux thèmes (texte `--color-text` sur le fond du bandeau), aucune erreur ; test e2e `admin.spec.ts` mis à jour sur le nouveau texte. Non vérifié : e2e relancés (nécessitent `npm run build`), lecteur d'écran réel.

## Un visiteur ne voit que du contenu publié (01/12/2026)

Demande d'Adri : supprimer les brouillons visibles, sur le site public et dans la démo.

**Constat (production, 01/12/2026)** :
- la route publique `GET /api/projects`, lue par le site **et** par la démo `/admin` des visiteurs, renvoyait les 9 projets, dont 4 non publiés : C+Paie, Portfolio, DressMeUp et Job Search Automator (règle « publié » = `isListedProject` : un type + passages délicats + itinéraire + arrivée) ;
- leurs fiches restaient ouvertes par l'adresse, et deux étapes de l'accueil y menaient (« Le grand saut » → C+Paie, « S'équiper » → DressMeUp) ;
- la fenêtre « Le Carnet » de l'accueil portait la note « Articles de lancement proposés (brouillons) » et, base injoignable, une liste de 4 articles provisoires marqués « Brouillon » ;
- le cairn final de repli (`data/stages.ts`) s'appelait « Étape à écrire ensemble » (texte d'attente ; la base n'a pas de cairn final, ce titre n'apparaît que si la base est injoignable).

**Corrigé** :
- `server/api/projects.get.ts` et `server/api/loop-content.get.ts` ne renvoient que les projets publiés ; même filtre sur les replis statiques (`stores/projects.ts` → `publicFallback`, `utils/loopMarkup.ts` → `loopStages`). Conséquences : la fiche d'un projet non publié répond 404, les étapes ne mènent qu'à des projets publiés, la démo ne liste que 5 projets. L'admin connecté lit toujours tout (`/api/admin/projects`).
- Carnet de l'accueil : liste de brouillons et pastille « Brouillon » supprimées ; note « Articles du carnet, du plus récent au plus ancien. », ou « Les récits arrivent bientôt : retrouvez-les sur la page Carnet. » s'il n'y a aucun article.
- Cairn final de repli : « Votre projet, la prochaine étape » (« Le tracé continue avec vous : une mission, un projet, une cordée. »).

**À savoir** : les articles du Carnet n'ont pas d'état « brouillon » : tout article enregistré dans /admin/carnet est public. Les étapes et les outils IA sont tous publics par nature.

**Pour publier un projet masqué** : remplir dans /admin › Projets son type (ou un slug connu), « Passages délicats », « L'itinéraire choisi » et « Arrivée ».

Vérifié (serveur local branché sur la base) : `/api/projects` renvoie 5 projets ; `/projects/job-search-automator` et `/projects/Mode-Dressing` → 404, `/projects/coachflow` → 200 ; liens d'étape vers les seuls projets publiés ; démo /admin (visiteur) : 5 lignes ; 291 tests unitaires (nouveau test : projet non publié ni renvoyé ni lié). Non vérifié : la production (pas encore déployée), le cache CDN de `/api/loop-content` (60 s).
