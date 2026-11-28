# Charte graphique — jetons de couleur jour / nuit

Source : `assets/loop/loop.source.css` (bloc de jetons en tête de fichier, juste avant `html{scroll-padding-top…}`) ; compilé dans `loop.css` par `scripts/scope-loop-css.cjs`. Les palettes dynamiques du jour et de la nuit (`E_DAY`, `E_NIGHT` dans `loop.js`) posent `--bg --fg --muted --line --acc --acc-text --card`.

## Règle de symétrie
Chaque rôle existe dans **les deux thèmes** avec la même clé. Un composant cite un rôle (`var(--brand)`), jamais une couleur brute. Ajouter un besoin = ajouter un rôle des deux côtés, pas une exception d'un seul thème. Le thème est posé sur `<html data-theme="light|dark">` très tôt (script d'en-tête, `localStorage asc-theme` ou `prefers-color-scheme`).

## Jetons de base
| Jeton | Nuit (`E_NIGHT`) | Jour (`E_DAY`) |
|---|---|---|
| `--bg` | `#070A0E` / ciel `#050811` | `#F4F8FA` / ciel `#EBC39C` |
| `--fg` | `#E6F4F1` | `#12222B` (> 10:1) |
| `--muted` | `#9DB0C8` | `#435862` (≥ 4,5:1) |
| `--line` | `#222E42` | `#BCD0DA` |
| `--acc` | `#E26D3B` | `#DF6C4F` |
| `--acc-text` | `#E26D3B` | `#B23F27` |
| `--card` | `#121B2B` | `#E3ECF1` |

Le repli CSS de `:root` reprend désormais les valeurs du jour (l'ancien `--muted:#56615B` n'atteignait que 3,9:1).

## Jetons de marque et d'interface
| Jeton | Nuit | Jour | Usage |
|---|---|---|---|
| `--brand` | `#EE9468` cuivre | `#27465C` ardoise (6,3:1) | logo, « Cordée » |
| `--brand-hover` | `#F5B08C` | `#16303F` | survol |
| `--brand-fill` | `#1A0E08` | `#F2EEE6` | mousqueton |
| `--brand-halo` | transparent | `rgba(252,247,238,.9)` | halo du texte |
| `--sep` | `rgba(226,140,100,.5)` | `#27465C` | séparateur Étapes │ Outils |
| `--underline` | `#E26D3B` | `#27465C` | soulignement des boutons |
| `--focus` | `#E26D3B` | `#1B1712` | contour de focus de la marque |
| `--ft` | `5,8,17` | `235,195,156` | dégradé du pied de page |

## Jetons de la porte de chargement et de l'aiguille
| Jeton | Nuit | Jour |
|---|---|---|
| `--needle-1…4` | `#F59A5C #D4581F #DDE3E7 #9AA3AA` | `#D2672B #A8401B #4A4F55 #23272B` |
| `--needle-pivot` | `#0B0D10` | `#1B1712` |

## Jetons du panneau d'instrument (fiche projet)

La fiche projet (`#dlgTool.is-proj`) reste sombre dans les deux thèmes ; ses rôles ont donc la même valeur jour et nuit (`:root`).

| Rôle | Valeur | Usage |
|---|---|---|
| `--panel-glass` | `rgba(10,15,26,.8)` | fond en verre sombre (flou 16 px) |
| `--panel-ink` | `#E6F4F1` | titre et texte (14,6:1 sur le pire fond) |
| `--panel-muted` | `#B9C6CC` | libellés, légende (9,5:1) |
| `--brass-hi` / `--brass` / `--brass-lo` / `--copper` | `#F3DDA6` / `#C79A52` / `#7C5526` / `#D9824E` | liseré laiton brossé, cadre de la photo, lignes de fuite ; `--brass-hi` porte aussi la ligne de coordonnées et les chiffres clés (12,4:1) |
| `--steel-hi` / `--steel` / `--steel-lo` | `#F2F5F7` / `#AEB7BE` / `#59636B` | bouton de fermeture en métal (icône 8:1, bord 8:1 sur le panneau) |
| `--panel-cut` | `28px` | biseau des coins opposés (18 px sur téléphone) |

## Jetons du panneau d'étape (carte des expériences)

Le panneau `#stopCard` est en verre sombre dans les deux thèmes ; ses rôles ont la même valeur jour et nuit (`:root`). Contrastes calculés sur le pire fond, le verre posé sur la page claire (#313949).

| Rôle | Valeur | Usage | Contraste |
|---|---|---|---|
| `--exp-glass` | `rgba(15,23,42,.85)` | fond (flou 16 px) | |
| `--exp-edge` | `rgba(226,109,59,.4)` | bord cuivre | décoratif |
| `--exp-ink` | `#F8FAFC` | titre, résumé, points, badges | 11,1:1 |
| `--exp-meta` | `#FDD3B8` | année · catégorie | 8,4:1 |
| `--exp-muted` | `#CBD5E1` | ✕, « Fiche complète » | 7,8:1 |
| `--exp-cta` / `--exp-cta-hover` / `--exp-cta-ink` | `#F08A57` / `#F6A77D` / `#0A0F1A` | bouton « Voir le site » | 7,7:1 (9,8:1 au survol) |
| `--exp-chip` | `rgba(226,109,59,.55)` | bord des badges techno | décoratif |

## Accessibilité (WCAG 2.1 AA / RGAA)
Texte ≥ 4,5:1 ; éléments graphiques et focus ≥ 3:1 ; focus visible 3 px sur la marque et la porte, dans les deux thèmes ; la couleur ne porte jamais seule l'information.

## Reste à migrer
Le bouton « Lancer la visite guidée » n'utilise que des rôles : bouton sans contour depuis le 17/11/2026, `--cta-line` (triangle ▶, orange de signal), `--cta-tint` (voile au survol), `--cta-ring` (halo), `--fg` (texte) et `--focus`. `--vignette` sert au voile de profondeur de l'accueil. Fond photographique du hero (14/11/2026) : `--hero-photo`, `--hero-photo-m`, `--hero-scrim` (r,g,b), `--hero-a1`, `--hero-a2`, `--hero-eyebrow` (voir `docs/ecran-accueil-corde.md`). Cartes, menu, autres boutons CTA et formulaire de contact portent encore des couleurs du jour en dur (`#A8401B`, `#8F2F1B`, `#4E200E`…). Prochaine étape : les remplacer par des rôles (`--cta-bg`, `--cta-fg`, `--surface-border`…).

## Historique
- Essai du logo en `#0066FF` : abandonné, retour à l'ardoise (le jour) et au cuivre (la nuit).

## Palette des pages Nuxt (lot L3, 22/11/2026)
Source : `assets/css/main.css`. Palette de marque : Deep Forest `#202925`, Warm Paper `#F1F0E9`, Signal Orange `#D9764E`, Stone Grey `#A6AE9F`. Le Signal Orange seul ne tient pas le contraste en texte (3,0:1 sur le papier, 4,0:1 sur la surface sombre) : il est assombri en jour et éclairci en nuit.

| Rôle | Jour | Nuit | Contraste mini (fond / surface / moments) |
|---|---|---|---|
| `--color-bg` / `--color-surface` | `#F1F0E9` / `#E5E4DA` | `#202925` / `#2A3530` | — |
| `--color-text` | `#202925` | `#F1F0E9` | 11,7:1 jour · 11,1:1 nuit |
| `--color-accent` | `#9E4220` | `#E0865F` | 5,0:1 jour · 4,7:1 nuit |
| `--color-accent-text` | `#803515` | `#F9B28A` | 6,6:1 · 5,4:1 (pastille teintée) |
| `--color-muted` | `#555E53` | `#A6AE9F` | 5,2:1 · 5,6:1 |
| `--color-secondary` | `#33523A` | `#A3CCA0` | 5,8:1 · 4,9:1 (pastille teintée) |
| `--color-danger` / `--color-success` | `#A32620` / `#1F6B3A` | `#F2928A` / `#8DBB8A` | ≥ 5,0:1 |

Moments de la page (`data-time`) : aube `#ECEFE9/#E0E5DD`, heure dorée `#F3EBDA/#EDE4D1`, nuit (jour) `#EFE9E1/#E8E1D8` ; en nuit : `#1B2420/#242F2B`, `#24251F/#2E2F27`, `#18211E/#212C28`. Pastilles fixes `--badge-learn/pro/trail/behind` (texte blanc ≥ 4,8:1), `--badge-side-bg` + `--color-text-fixed`. Contrastes calculés par script le 22/11/2026 ; `npm run test:e2e` (baseline axe) non relancé.

## Taille minimale du texte (27/11/2026)

Règle : **12 px minimum** pour tout texte ; **11 px** toléré seulement pour les micro-libellés en **capitales avec interlettrage** (surtitres, badges, repères). Rien en dessous.

Relevés le 27/11/2026 (audit : textes de 9 à 10,5 px) :
- **Accueil** (`assets/loop/loop.source.css`, 25 déclarations) : badge « Offre prioritaire » (9 → 11 px), numéros et kicker des offres (`.svc-n`, `.svc-k` → 12 px), « Technologies » / repères des offres (`.svc-t`, `.svc-x > summary` → 11 px), badge et titre des infobulles (`.tip-badge`, `.tip-k` → 11 px), wordmark mobile `.brand .bn` (10,5 → 11 px), intitulé « Hors parcours » (`.menu .sec-h` → 11 px), numéros de la frise, chiffres et légendes de la carte d'étape, étiquettes et tags (`.stip i`, `.sc-stats span`, `.sc-imgs figcaption`, `#stopCard .sc-tags li`, `.sh-list .bd`, `.tlbl`, `.altrail .rcap`, `#s2 .head p.tot` → 12 px), accroche `#head1 .lede` (plancher du `clamp` 11,5 → 12 px), libellé « Visite guidée » du cadran (`.dial-go .dg-l` → 11 px). Sous 1 200 px, le badge « Offre prioritaire » garde une seule ligne (interlettrage .06em, `nowrap`).
- **Pages** : `TechBadge` (technologies), badges de `ProjectCard` (difficulté, statut, tags), `AiToolCard`, badges et dates du Carnet, légende de photo de la fiche projet, aide de `/outils/allure-denivele`, admin (crédit photo, badges) → 12 px ; `.gps-tag`, « Hors parcours » et numéro du menu des pages (`TrailNav`), badge de source photo de l'admin → 11 px (capitales espacées) ou 12 px.

**Vérifié** (Chromium) : aucun texte visible sous 11 px, ni sous 12 px hors capitales, sur l'accueil (L'atelier et la carte, 1440 × 900, 1366 × 720, 1024 × 700, 390 × 800) et sur `/projects`, `/carnet`, `/ai-tools` (390 et 1440) ; 290/290 tests, lint 0 erreur. **Non vérifié** : textes peints dans les canvas 3D (cadran, stèles, montre du bivouac), qui sont décoratifs et doublés en HTML.
