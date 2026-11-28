# 02 · Direction artistique

> Synthèse du langage visuel et des règles d'interaction. Sources : `charte-graphique.md`, `typographie.md`, `ecran-accueil-corde.md`, `wayfinder.md`, `fiche-projet.md`, `CLAUDE.md`.

## Univers

Montagne, trail, carte topographique, instrument d'orientation. Le vocabulaire (sentier, étape, cordée, bivouac, cairn) revient dans les menus, les titres et les messages. Pas de grain « skate » : les photos d'ambiance sont en couleur (retiré le 30/10/2026, à ne pas réintroduire).

## Couleurs : des rôles, jamais de couleur brute

Règle de symétrie : chaque rôle existe en **jour et en nuit** avec la même clé. Un composant cite un rôle, pas une valeur.

| Contexte | Jetons | Fichier |
|---|---|---|
| Accueil (boucle) | `--bg`, `--fg`, `--muted`, `--line`, `--acc`, `--acc-text`, `--card`, `--brand`… | `assets/loop/loop.source.css` (compilé en `loop.css`) |
| Pages Nuxt et `/admin` | `--color-bg`, `--color-surface`, `--color-text`, `--color-muted`, `--color-accent`, `--color-secondary`, `--color-vue`, `--color-nuxt` ; `--color-highlight` décoratif seulement | `assets/css/main.css` |

Valeurs de base de l'accueil (`docs/charte-graphique.md`) :

| Rôle | Nuit | Jour |
|---|---|---|
| `--bg` | `#070A0E` | `#F4F8FA` |
| `--fg` | `#E6F4F1` | `#12222B` (> 10:1) |
| `--acc` | `#E26D3B` | `#DF6C4F` |
| `--acc-text` | `#E26D3B` | `#B23F27` |
| `--brand` | `#EE9468` (cuivre) | `#27465C` (ardoise, 6,3:1) |

Deux axes indépendants : le **moment de la page** (`data-time` : aube pour `/about`, jour par défaut, heure dorée pour `/carnet`, nuit pour `/contact`, qui ne change que les fonds) et la **préférence du visiteur** (`.dark`), qui l'emporte toujours : aucune page ne force le mode sombre.

Contrastes visés : texte ≥ 4,5:1, composants et focus ≥ 3:1. Les panneaux d'étape et de fiche sont en verre sombre dans les deux thèmes (texte ≥ 7:1).

**Chantier annoncé (lot L3 de la refonte)** : adopter la palette Deep Forest `#202925` / Warm Paper `#F1F0E9` / Signal Orange `#D9764E` / Stone Grey `#A6AE9F`, avec un orange plus foncé pour le texte en mode clair (le calcul donne 2,76:1 pour `#D9764E` sur `#F1F0E9`, insuffisant pour du texte). Pas encore appliqué.

## Typographie

**Trois familles sur tout le site (28/11/2026)** : **Inter** (texte courant), **Cordée Serif** (Cormorant Garamond, 500 et 600, romain et italique : titres et récit, accueil et pages ; remplace DM Serif Display, retirée), **JetBrains Mono** (interface, chiffres, cadran). Déclarées une seule fois dans `assets/css/fonts.css` (sous-ensemble latin, `font-display: swap`). Seule la serif du h1 est préchargée : accueil 500 italique (`LoopHome.vue`), pages 600 droit (`layouts/default.vue`, h1 des pages en 600). Les chiffres de Cormorant sont elzéviriens (« 30 » ressemble à « 3o ») : le sous-ensemble ne contient pas `lnum` ; à régénérer avec `lnum` si des chiffres en serif doivent rester lisibles. Tailles minimales : 11,5 px sur très petit écran, 12 px et plus ailleurs ; texte lisible à 200 % sans défilement horizontal.

## Les scènes de l'accueil

- **Premier écran** : titre phrase par phrase, accroche, un seul bouton principal « Lancer la visite guidée » (bouton fantôme : texte `--fg`, triangle orange, sans fond), montre GPS en 3D à droite sur grand écran, fond de gorge photographique. Hiérarchie : surtitre → titre → accroche → action → montre. Les courbes filaires du premier écran ont été retirées le 17/11/2026.
- **Cadran de la montre** : épuré (graduations, N E S O, azimut en direct, aiguille). Quatre zones interactives, infobulle HUD en verre sombre, l'aiguille s'aimante sur le point cardinal visé. Pas d'effet de proximité (retiré : trop de zones proches).
- **S'équiper** : chaque poussoir de la montre porte une LED cuivre, un outil est sélectionné et décrit dans une carte HUD reliée à la montre par un fil.
- **Carte des étapes** : trace GPS lissée, cairns gravés (stèles) et panneau d'étape en trois niveaux (titre et chiffre clé, images, histoire dépliable). Un cran de molette = une étape. Le cairn est le seul point focal ; compteur à rouleaux pour Km et D+.
- **Transition vers la flaque** : pluie, goutte au ralenti en 3D, impact dans l'eau, puis scène « Persévérer » (flaque, basket de trail, accès au profil et au carnet).
- **Bivouac** : feu, bûches, gamelle, montre ; formulaire de contact. Le sac de trail a été retiré (29/10/2026).
- Tout est **coupé ou figé** sous `prefers-reduced-motion` et dans la vue statique.

## WAYFINDER : repère de navigation clavier

Calque décoratif (`aria-hidden`), actif seulement au clavier, qui complète le focus natif sans le remplacer : un viseur à quatre coins autour de l'élément focalisé (nom affiché pour les contrôles sans texte), une trace pointillée de type carte entre deux positions successives (coupée si elle croiserait du texte), et sur l'accueil une barre d'altitude « 02 / 05 S'ÉQUIPER ». Il n'intercepte aucune touche et ne pose aucun `tabindex`. Sur la carte, la barre à deux niveaux (étapes globales, puis cairns) sert aussi de navigation. Détail : `docs/wayfinder.md`. Vérifié sur Chrome en 1440 px ; **non vérifié** : lecteurs d'écran, Safari, Firefox, téléphone avec clavier.

## FIELD MODE (« Mode terrain », lot L6, 23/11/2026)

Un seul réglage de lisibilité renforcée, choisi par le visiteur : bouton « Mode terrain » dans le panneau « Outils » des pages et dans « Réglages » de l'accueil. Clé unique `localStorage['field-mode']` (`utils/fieldMode.ts`, `composables/useFieldMode.ts`, `plugins/field-mode.client.ts`).

Effets (classe `field-mode` sur `<html>`) : texte à 112,5 %, texte discret (`--color-muted`) pris à la couleur du texte principal, focus de 4 px, boutons de 48 px minimum, plus aucune animation, transition ni flou (`backdrop-filter`), scène 3D en pause, son coupé ; sur l'accueil, vue statique. Couleurs uniquement par les jetons (testé). Il ne conditionne jamais l'accessibilité de base : le site reste conforme sans lui, et la vue statique, la pause et `prefers-reduced-motion` existent indépendamment.

**Pas encore fait :** l'« aide clavier » (la barre WAYFINDER reste réservée au clavier, sans panneau d'aide), le texte agrandi et les contrastes renforcés dans la boucle d'accueil elle-même (la vue statique garde ses styles), un indice « Mode terrain » dans le menu « Outils » de l'accueil (seul le dialogue Réglages l'a). **Non vérifié :** lecteurs d'écran, Safari, Firefox, téléphone ; rendu visuel du mode sur toutes les pages (axe OK sur `/about` et le comportement sur `/`).

## Fiche projet

En-tête à deux colonnes (titre, accroche, résultat clé, boutons « Voir le site » / « Voir le code » | photo d'ambiance en couleur ou capture dans un cadre de navigateur), fiche technique en cartes, chapitres numérotés sur un sentier vertical en pointillé (Départ, Passages délicats, Itinéraire, Arrivée), puis « Une étape à écrire ensemble ? » vers le contact et les fiches voisines. Détail : `docs/fiche-projet.md`.
