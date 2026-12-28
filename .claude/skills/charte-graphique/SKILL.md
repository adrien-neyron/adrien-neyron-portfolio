---
name: charte-graphique
description: Jetons de couleur, typographie et symétrie jour/nuit du portfolio. À utiliser pour tout changement visuel.
---
# Charte graphique

Source unique : `docs/charte-graphique.md` et `assets/css/main.css`. Ne pas recopier les valeurs ici.

Règles : couleurs uniquement via les rôles (`--color-bg`, `--color-text`, `--color-accent`, `--color-muted`, `--color-secondary`…), jamais de couleur brute ; chaque rôle existe en jour et en nuit ; échelle typographique de `assets/css/type.css` ; vocabulaire de l'aventure (sentier, étape, cordée, bivouac) ; toute nouvelle route est ajoutée à `TIME_BY_SECTION`.

## Pièges
- Le Signal Orange seul n'a que 3,0:1 sur le papier : utiliser `--color-accent` ou `--color-accent-text`.
- Ne pas forcer le mode sombre sur une page : le bouton Jour/Nuit doit marcher partout.
