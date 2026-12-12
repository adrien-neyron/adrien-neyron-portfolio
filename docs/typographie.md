# Typographie : trois familles, un rôle chacune

Mise à jour du 12/12/2026. Remplace la règle « deux familles » du 12/10/2026 (serif + mono, Inter retiré de l'accueil), qui ne décrivait plus le site : depuis le 28/11/2026 l'accueil et les pages utilisent trois familles. Source de vérité dans le code : `assets/css/type.css` (rôles et échelle) et `assets/css/fonts.css` (chargement).

## Les trois familles

| Variable | Famille | Rôle | Exemples |
|---|---|---|---|
| `--serif` | **Cordée Serif** (Cormorant Garamond 500 / 600, romain et italique) | Titres et récit | `h1`, `h2`, titres de cartes, nom de marque |
| `--sans` | **Inter** (variable, 300 à 700) | Lecture | Accroche, paragraphes, descriptions, boutons d'action du hero |
| `--mono` | **JetBrains Mono** (variable, 400 à 700) | Labels, données, interface | Surtitres, numéros d'étapes, chiffres clés, technologies, rail de progression, menus, texte du cadran 3D |

Règle : la mono ne sert **jamais au texte courant**. Un paragraphe de plus de deux lignes est en Inter.

## Échelle unique

12 / 14 / 16 / 20 / 28 / 44 / 72 px, exposée par `--fs-12` à `--fs-72` (en `rem`, donc elle suit le réglage de taille du navigateur). De 20 à 72 px la taille est fluide entre 360 et 1 440 px de large. Aucune taille hors de cette échelle : toute taille CSS et toute taille Tailwind (`@theme` de `assets/css/main.css`) renvoie à l'un de ces paliers.

## Chargement

- Polices locales, sous-ensemble latin, `font-display: swap` (`assets/css/fonts.css`) ; Cormorant avec `size-adjust: 110 %` pour limiter le décalage au remplacement.
- Seule la serif du `h1` est préchargée : 500 italique sur l'accueil (`components/loop/LoopHome.vue`), 600 romain sur les pages (`layouts/default.vue`). Aucune précharge globale dans `nuxt.config.ts`.
- Les chiffres de Cormorant sont elzéviriens (pas de `lnum` dans le sous-ensemble) : pour les données chiffrées, préférer la mono.

## Accessibilité

- Taille minimale 12 px ; 11 px uniquement pour les micro-libellés en capitales espacées de `docs/charte-graphique.md` (règle du `CLAUDE.md`).
- Zoom du texte à 200 % : les lignes passent à la ligne, sans coupure horizontale.
- Une mono fatigue sur les longs textes : c'est la raison du rôle « lecture = Inter ».

## À corriger dans cette doc si le code change

Ne pas décrire ici une règle que `type.css` ne porte pas. Toute famille ou taille nouvelle passe d'abord par `type.css` / `fonts.css`, puis par ce fichier.

## Non vérifié à ce jour

Rendu réel de chaque palier sur appareil, poids des fichiers de police en production (non mesuré), conformité des tailles dans les fichiers de `loop.source.css` (la règle « aucune taille hors échelle » est annoncée par `type.css`, pas contrôlée ici).
