# Sécurité et finitions (lot L9, 25/11/2026)

## En-têtes HTTP

Source unique : `utils/securityHeaders.ts` (`buildSecurityHeaders`), appliquée à toutes les routes par `routeRules['/**'].headers` dans `nuxt.config.ts`, **en production seulement** (la CSP gênerait le rechargement à chaud du mode dev). Testé : `tests/unit/securityHeaders.test.ts`.

| En-tête | Valeur | Pourquoi |
|---|---|---|
| `Content-Security-Policy` | voir ci-dessous | limite ce que la page peut charger |
| `X-Content-Type-Options` | `nosniff` | le navigateur ne devine pas le type des fichiers |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | pas d'URL complète envoyée aux sites tiers |
| `Permissions-Policy` | caméra, micro, géolocalisation, paiement, USB coupés | le site n'en a pas besoin |
| `Cross-Origin-Opener-Policy` | `same-origin-allow-popups` | isole la page tout en gardant possible une connexion Auth0 en fenêtre |
| `Strict-Transport-Security` | `max-age=31536000` | HTTPS imposé un an (sans `includeSubDomains` ni `preload`) |

### Politique de contenu (CSP)

`default-src 'self'` ; scripts et styles `'self' 'unsafe-inline'` ; images `'self' data: blob:` + `images.unsplash.com` (photos d'ambiance) + `*.public.blob.vercel-storage.com` (fichiers de /admin) ; polices, médias, workers sur le site (`blob:` pour la 3D et le son) ; `connect-src 'self' blob:` + le domaine Auth0 (variable `AUTH0_DOMAIN`, lue **au build**) ; `frame-src` : Auth0 seulement ; `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`.

- **Pourquoi `'unsafe-inline'`** : Nuxt écrit son état de page et le script du mode jour / nuit dans le HTML. C'est la faiblesse restante de cette CSP (une injection HTML pourrait exécuter du script). Les contenus de /admin passent par `marked` + `v-html` sans filtre (voir CLAUDE.md, Carnet) : acceptable tant que seul l'administrateur écrit. Piste : module `nuxt-security` avec nonces.
- **Ajouter un service tiers** (image distante, script, API appelée par le navigateur) = l'ajouter à `buildCsp` **et** au test. Sans cela le navigateur le bloque, avec une erreur « violates the Content Security Policy » en console.
- **Vérification faite le 25/11** : 12 pages (publiques, `/admin`, `/admin/login`), thèmes clair et sombre, accueil parcouru en défilant : aucune violation (une seule trouvée au premier essai, `fetch` de `blob:` par la 3D, corrigée par `blob:` dans `connect-src`). Les 102 tests e2e passent avec les en-têtes. **Non vérifié** : connexion Auth0 réelle (domaine de démonstration), envoi du formulaire avec Resend, en-têtes servis par Vercel en production (à contrôler avec `curl -I` après déploiement, y compris sur un fichier statique).

## Domaine, partage, données structurées

- Domaine unique : `adrienneyronportfolio.vercel.app` (décision du 22/11, `docs/07-verite-du-contenu.md`). Les deux repères de l'ancienne adresse dans `assets/loop/loop.js` sont remplacés. **À faire côté Vercel** : variable `SITE_URL` et redirection 301 de l'autre domaine.
- Image de partage par défaut `public/og-default.png` (1200 × 630, palette Deep Forest / Warm Paper / Signal Orange, courbes de niveau, aucun chiffre) ; `twitter:card` toujours `summary_large_image` ; l'accueil déclare aussi `og:image:width` / `height` et `twitter:image`. Une fiche projet avec photo d'ambiance garde sa photo. Régénération : script Python décrit dans le commit (Pillow + matplotlib), ou remplacer le fichier.
- JSON-LD de l'accueil : `Person` enrichi de `makesOffer` (les quatre offres de `data/loopServices.ts`, sans tarif). Pas de note, pas d'avis, pas de chiffre.
- Honeypot : les deux formulaires (page `/contact`, bivouac de l'accueil) ont leur champ piège dans un conteneur `aria-hidden="true"` hors écran, avec `tabindex="-1"` (vérifié dans le code).
- Déclaration d'accessibilité (`/accessibilite`) mise à jour : mode terrain, absence de défaut détecté par les tests automatiques (baseline de contraste à 0), limites des contrôles. Le taux de conformité reste **non mesuré**.
