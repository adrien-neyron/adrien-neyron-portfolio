# Brouillon des fiches projet (lot L5, 22/11/2026)

**Statut : brouillon à relire, rien n'est appliqué.** Ni `data/projects.ts` ni la base n'ont été modifiés. Chaque texte reprend uniquement des faits déjà présents dans `data/projects.ts` ; ce qui manque est marqué **[à compléter]** (je ne l'invente pas). À saisir ensuite dans `/admin › Projets` (la base prime sur `data/projects.ts`), puis à reporter dans `data/projects.ts` pour le repli.

Gabarit : **Le problème** (`challenge`) · **Ce que j'ai fait** (`solution`) · **Le résultat** (`result`). Un paragraphe = une ligne vide. Phrases courtes, un fait vérifiable par phrase, lisibles par un recruteur non développeur ; le détail technique reste dans la stack.

## 1. Click2SellSite — Sprint Accessibilité (mission de mai à octobre 2026, Lyon)

**Le problème**
Click2SellSite (YepGarage) est une plateforme SaaS Vue 3 déjà en production : des garages y créent leur site de vente et de pose de pneus. Ses composants (carrousel, modales, onglets, formulaires) n'avaient pas été pensés pour l'accessibilité. Il fallait les rendre conformes RGAA / WCAG 2.1 AA sans changer le design ni casser les fonctionnalités, sur un site disponible en plusieurs langues.

**Ce que j'ai fait**
J'ai repris les composants un par un : navigation au clavier (onglets, accordéons), boutons sémantiques à la place des liens et blocs cliquables, panneaux latéraux rendus inertes quand ils sont fermés, annonceur ARIA global pour les changements d'état, libellés d'accessibilité centralisés dans un seul fichier.

Pour que ça tienne dans le temps : règles de lint d'accessibilité bloquantes à chaque commit, tests Vitest dédiés, et vérification manuelle au lecteur d'écran Orca (Linux) avec un contrôle croisé Chrome / Firefox.

**Le résultat**
Remédiation livrée sur la barre de navigation, les accordéons, les onglets, les modales, le fil d'Ariane, le carrousel, le localisateur de garages et les formulaires. Un contrôle automatique empêche désormais les régressions d'accessibilité, les conventions sont documentées pour l'équipe. Conformité RGAA de la plateforme : 30 % → 52 % (mai – octobre 2026) — **[à compléter]** quel périmètre, quelle grille et quelles dates de mesure (point ouvert de `docs/07-verite-du-contenu.md`).

*À corriger dans les données* : `stats` contient encore « 7 langues pour les libellés d'accessibilité », alors que la décision du 22/11 était de supprimer « 7 langues ». Remplacer par un fait vérifiable (ex. « lint accessibilité bloquant à chaque commit » déjà présent, ou le nombre de composants remédiés **[à compléter]**).

## 2. Outil métier DGFiP (mission de 2 ans, Paris)

**Le problème**
Des agents de la DGFiP traitaient à la main des configurations techniques répétitives, avec des outils vieillissants, pour intégrer de nouveaux projets. Il fallait moderniser ce traitement sans déstabiliser le système d'information en place, dans un cadre réglementé.

**Ce que j'ai fait**
J'ai développé l'interface (Vue.js 3, Vuex) connectée à l'API REST de GitLab et à une API FastAPI (Python), avec un pipeline de déploiement GitLab CI/CD, des tests unitaires et d'intégration, et une interface pensée à partir des usages réels des agents.

**Le résultat**
Le temps de traitement des processus ciblés a baissé de 50 %. L'application est en production depuis 2 ans. **[à compléter]** comment les −50 % ont été mesurés (avant / après, sur quels processus) ; droit de citer la DGFiP : confirmé par Adri le 22/11 (trace écrite à conserver).

## 3. CoachFlow (plateforme de formation, projet perso)

**Le problème**
Un coach sportif débutant a besoin d'un parcours structuré pour devenir professionnel, et de rester motivé pendant plusieurs semaines. Il fallait une expérience d'apprentissage qui donne envie de continuer.

**Ce que j'ai fait**
J'ai conçu et développé la plateforme (React 18, TypeScript, Vite, Supabase) : un parcours de 6 phases et 82 leçons (vidéo, PDF, quiz, projets réels), une gamification (points d'expérience, 5 niveaux, badges, défis hebdomadaires, classement), une certification partageable sur LinkedIn et un panneau d'administration pour gérer le contenu.

**Le résultat**
Plateforme déployée et fonctionnelle, avec le parcours complet de 82 leçons sur 14 semaines. **[à compléter]** si des utilisateurs réels l'utilisent (nombre, période) : sinon laisser « projet personnel, pas de mesure d'usage ». Durée de réalisation : 3 semaines (`duration`).

## 4. RunFit Advisor (projet perso)

**Le problème**
Choisir une chaussure de running ou de trail parmi des centaines de modèles est difficile, et les comparateurs existants personnalisent peu selon la morphologie du coureur.

**Ce que j'ai fait**
J'ai construit un moteur de recommandation à partir d'un profil complet (morphologie, niveau, terrain, distance) : questionnaire, algorithme de scoring, interface « swipe » pour affiner les préférences, authentification Supabase, synchronisation automatique du catalogue par tâches planifiées, liens affiliés (Awin, CJ, Amazon). Stack : Nuxt 3, Vue 3, TypeScript.

**Le résultat**
Application déployée et opérationnelle, catalogue synchronisé automatiquement, liens affiliés actifs. **[à compléter]** si utilisée (visiteurs, recommandations) — aucun chiffre d'audience n'est affiché tant qu'il n'est pas mesuré.

*Remarque* : seul projet perso en Nuxt 3 / Vue 3, donc le plus proche du positionnement Vue 3 ; c'est celui à mettre en avant côté « projets personnels ».

## 5. Job Search Automator (projet perso, en cours)

**Le problème**
La recherche d'emploi à la main prend du temps : veille quotidienne, tri des offres, lettres de motivation adaptées. L'objectif était d'automatiser sans perdre la pertinence ni le contrôle humain.

**Ce que j'ai fait**
J'ai orchestré le pipeline avec Make.com : collecte des offres avec Playwright, scoring de pertinence et rédaction de lettres avec l'API Claude, suivi dans Airtable, et un tableau de bord React où je valide chaque candidature avant envoi.

**Le résultat**
Pipeline opérationnel, projet encore en cours. Gain de temps estimé à environ 80 % par candidature (**estimation personnelle, 2026, non mesurée**, à garder comme telle). La validation humaine avant envoi préserve la qualité.

## 6. DressMeUp (projet perso de 2023, remis en ligne en octobre 2026)

**Le problème**
L'application mobile (garde-robe numérique) ne pouvait s'essayer qu'en l'installant. Pour la rendre utilisable par n'importe qui, il fallait la faire passer à Expo SDK 57 (Expo Go ne gère que la dernière version), l'adapter au web et ouvrir la base de données à un déploiement sans serveur dédié.

**Ce que j'ai fait**
J'ai migré Expo SDK 54 → 57 (React Native 0.86, React 19) et remplacé expo-router, devenu incompatible. J'ai exporté une version web statique avec un cadre mobile de 430 px, déployé l'API Express comme fonction Vercel connectée à MongoDB Atlas, et mis en place le déploiement continu (chaque push redéploie le front).

**Le résultat**
L'application s'ouvre dans un navigateur sans installation, et sur téléphone via Expo Go. Front et API sont déployés séparément sur Vercel.

## À trancher avant de saisir

1. Les trois chiffres à sourcer ou à garder sous réserve : 30 → 52 % (Click2SellSite), −50 % (DGFiP), ≈ 80 % (estimation, Job Search Automator).
2. Click2SellSite : `role` mentionne encore « mission ESN — Amiltone » alors que la mission est présentée chez Tyredating ; à aligner sur ce que tu veux montrer.
3. Aucun projet n'a de section « pour votre besoin » propre : la fin de fiche renvoie vers les trois offres (voir `05-contenus-et-projets.md`). Si tu veux un lien explicite projet → offre (ex. Click2SellSite → remédiation), c'est un champ à ajouter : à décider.
4. Les captures de Click2SellSite (Euromaster.ro) sont celles d'un client : droit de citer confirmé pour les noms, à confirmer aussi pour les images.
