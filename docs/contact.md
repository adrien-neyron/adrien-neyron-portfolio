# Formulaire de contact : envoi réel (30/10/2026)

Avant : le formulaire du Bivouac n'envoyait rien (`mailto:` pré-rempli, perdu sans messagerie) et `/contact` passait par EmailJS avec des identifiants en dur. Voir `docs/audit-ux-projets-contact.md`.

Maintenant : **une seule route**, `POST /api/contact` (`server/api/contact.post.ts`), appelée par le formulaire du Bivouac (`loop.js`, `#cntForm`) et par `pages/contact.vue`.

- **Service** : Resend, offre gratuite (100 mails/jour, 3 000/mois), appelé en HTTP (`fetch`), aucune dépendance. `@emailjs/browser` retiré.
- **Variables d'environnement** (Vercel › Settings › Environment Variables) :
  - `RESEND_API_KEY` : obligatoire (resend.com › API Keys). Absente → l'API répond 503 « L'envoi n'est pas configuré ».
  - `CONTACT_TO` : destinataire (défaut : `ADMIN_EMAIL`).
  - `CONTACT_FROM` : expéditeur (défaut `Portfolio <onboarding@resend.dev>`). **Sans domaine vérifié chez Resend, cet expéditeur ne peut écrire qu'à l'adresse du compte Resend** : créer le compte Resend avec l'adresse de réception (`CONTACT_TO`). Pour un expéditeur à ton nom, vérifier un domaine dans Resend.
- **Validation** (`utils/contactMessage.ts`, testée) : nom, e-mail valide, message ; longueurs bornées ; sujet sans saut de ligne (pas d'injection d'en-tête). `reply_to` = e-mail du visiteur : répondre au mail répond au visiteur.
- **Anti-spam** : champ piège `site` (invisible, hors tabulation, `aria-hidden`) : rempli → réponse « ok » sans envoi ; 5 envois / 10 min / IP, au mieux (mémoire de l'instance serverless).
- **Retour honnête** : « Envoi en cours… », « Message envoyé », ou l'erreur du serveur + « Vous pouvez aussi écrire à <adresse> » ; le texte saisi n'est jamais effacé en cas d'échec ; bouton désactivé pendant l'envoi. Sur `/contact` (06/11/2026) : plus de fenêtre qui se ferme seule (WCAG 2.2.1) ; message de succès **persistant** en `role="status"`, erreur d'envoi en `role="alert"`, et **erreurs par champ** (`aria-invalid` + `aria-describedby`, focus sur le premier champ en erreur ; WCAG 3.3.1 / 3.3.3, RGAA 11.10). Même champ piège `site` que le Bivouac.
- **Changer de service** : seule la fonction `fetch` de `contact.post.ts` change ; formulaires et validation restent.
- **À faire** : fusionner les textes de `/contact` et du Bivouac (source unique profil admin), voir l'audit.

## Bivouac : « Posons le sac. Écrivons la suite. » (27/11/2026)

La dernière étape de l'accueil n'est plus un bloc « Contactez-moi » : vocabulaire d'expédition et deux accès seulement (`assets/loop/loop.html`, `#bivtext`).

- **Titre** `h2#h-biv` : « Posons le sac. » puis « Écrivons la suite. » (deuxième phrase dans `.biv-2`, à la ligne). **Sous-titre** `.lead` : « De nouveaux projets, de nouvelles aventures, une même envie d'avancer ensemble. » (masqué sur téléphone, règle existante).
- **Un projet** · « Construisons la suite ensemble. » · lien « Décrire votre projet → » (était « Parler de votre besoin », 01/12/2026) vers `/contact` (même destination que le bouton de L'atelier).
- **Une cordée** · « Échanger, collaborer, avancer. » · bouton « Entrer en contact → » (`#bivOpen`, `aria-expanded`, `aria-controls="bivMore"`) qui déplie `#bivMore` : les liens directs existants (E-mail, LinkedIn, GitHub, rendez-vous, Page Contact) et le formulaire `#cntForm`, inchangés. Fermé par défaut avec JavaScript (`bivSet` dans `loop.js`), ouvert sans JavaScript. Le bouton « Contact » du pied de page l'ouvre avant d'amener au bivouac.
- **Ligne rassurante** `.biv-note` : « Disponible pour de nouveaux projets · Réponse sous 48 h » (deux morceaux insécables, coupure sur le point médian).
- Styles `.biv-*` dans `loop.source.css` (jetons `--fg`, `--acc-text`, `--line` ; cibles de 44 px ; lien souligné cuivre) ; sur grand écran, formulaire déplié, la carte défile seule (`:has(#bivMore:not([hidden]))`) au lieu de passer sous le pied de page.
- Texte en dur dans `loop.html` (pas encore éditable dans /admin, comme avant).

**Vérifié** (Chromium) : 1440 × 900 nuit et jour, 390 × 844 nuit, vue statique ; ouverture au clavier (Entrée, focus reste sur le bouton, `aria-expanded` passe à `true`), aucune erreur console, 290/290 tests. **Non vérifié** : contrastes mesurés des nouveaux textes (jetons de la charte déjà contrôlés, mais posés ici sur le verre du bivouac), lecteur d'écran, vrai téléphone, Lighthouse.
