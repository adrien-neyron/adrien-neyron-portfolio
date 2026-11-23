# Photo du hero avec rocher au premier plan (EVOL Compas, 23/11/2026)

But : que le compas 3D paraisse **posé sur un rocher**, comme sur l'image de référence d'Adri. La photo actuelle (`hero-gorge-*`) montre un canyon lointain à l'endroit du compas : aucune surface proche, l'ombre seule ne suffit pas.

## Où doit être le rocher
Mesuré sur un écran 1440 × 900 (la photo est en `cover`, centrée) :
- centre du compas ≈ **69 % de la largeur, 50 % de la hauteur** de l'image ;
- bord bas du compas ≈ **66 % de la hauteur**.

Il faut donc **le dessus d'un gros rocher plat, légèrement incliné vers le spectateur, entre 57 % et 85 % de la largeur, à 62–70 % de la hauteur**, et le rocher qui descend jusqu'en bas à droite du cadre. La moitié gauche reste dégagée (brume claire) pour le titre.

## Prompt (Gemini, même outil que `hero-gorge`)
Générer **deux images du même cadrage**, format paysage 16:10 ou 16:9, sans texte, sans objet, sans personne.

**Jour** :
> Photographie panoramique d'un canyon de grès rouge et ocre à la fin d'une journée chaude, brume légère et lumière dorée venant de la gauche. Au premier plan à droite, un gros rocher de grès au sommet large et presque plat, légèrement incliné vers l'objectif, net et bien détaillé (grain de la roche, petites fissures), dont le sommet se trouve aux deux tiers de la hauteur de l'image, entre le milieu et le bord droit. La moitié gauche de l'image est très claire et vaporeuse (brume crème), sans détail fort, pour accueillir un titre. Profondeur de champ : premier plan net, fond du canyon légèrement flou. Rien n'est posé sur le rocher. Pas de texte, pas de personne, pas d'objet. Style photo réaliste, tons crème, ocre, terracotta.

**Nuit** (même composition) :
> Même cadrage exactement que l'image précédente : canyon de grès, gros rocher au sommet plat au premier plan à droite, aux deux tiers de la hauteur. Nuit claire bleu marine, ciel étoilé discret, lune hors champ à gauche qui éclaire le sommet du rocher d'une lumière froide, légères hautes lumières cuivrées sur les arêtes. Moitié gauche sombre et calme pour le texte. Rien sur le rocher, pas de texte, pas de personne.

## Intégration
1. Déposer les deux images (jour, nuit) dans un dossier hors du dépôt.
2. `python3 -I scripts/hero-gorge.py <jour> <nuit> public/loop/` (le script nettoie, agrandit, étalonne aux couleurs de la charte et écrit `hero-gorge-{light,dark}{,-m}.webp`). Si on veut garder l'ancienne photo, écrire dans un autre dossier puis renommer en `hero-roc-*` et changer `--hero-photo*` dans `assets/loop/loop.source.css`.
3. Re-mesurer `--hero-top` (couleur du haut de l'image, voir `CLAUDE.md` « Hero top colour »), régénérer `loop.css` (`node scripts/scope-loop-css.cjs`).
4. Caler le compas sur le rocher : `COMPASS_TILT` et les décalages de `rockShadow` / `contactShadow` dans `update()` (`assets/loop/loop.js`).
5. Vérifier les contrastes du texte de gauche sur la nouvelle photo (voile `--hero-scrim`) et la version mobile (`-m`).

Provenance : image générée ; ne pas retirer les marqueurs de provenance éventuels (même règle que `hero-gorge`).

## Fait (23/11/2026)
Images livrées par Adri, intégrées en `hero-roc-*` (conversion `cwebp`, sans `hero-gorge.py`). Détails : `docs/ecran-accueil-corde.md` (« Nouvelle photo du hero : le rocher »).
