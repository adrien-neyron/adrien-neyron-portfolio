import type { Milestone, ProjectStat } from "~/utils/trail";

export interface ProjectData {
  id: string;
  title: string;
  tagline: string;
  role: string;
  description: string;
  challenge: string;
  solution: string;
  result: string;
  technologies: string[];
  image: { light?: string; dark?: string };
  cover?: string;         // photo d'ambiance (cartes + en-tête de fiche)
  coverCredit?: string;
  coverCreditUrl?: string;
  link?: string;
  code?: string;
  difficulty: "Apprentissage" | "Side Project" | "Professionnel";
  duration: string;
  category: "Mobile" | "E-commerce" | "Outil métier" | "LMS" | "IA" | "Automatisation" | "SI";
  status: "En production" | "En cours" | "Case study pro";
  impact?: string;
  // fiche topo (refonte « L'ascension ») — optionnels
  place?: string;
  coords?: { lat: number; lon: number };
  startDate?: string;
  profile?: number[];
  milestones?: Milestone[];
  stats?: ProjectStat[];
}

export const projects: ProjectData[] = [
  {
    id: "click2sellsite-accessibilite",
    title: "YepGarage — Sprint Accessibilité",
    tagline: "Remédiation RGAA/WCAG 2.1 AA à grande échelle sur un SaaS Vue 3 multi-marques",
    role: "Développeur front-end · accessibilité (mission de 6 mois)",
    description:
      "Sprint d'accessibilité mené chez Tyredating sur YepGarage, plateforme SaaS Vue 3 qui permet à des garages du monde entier de créer leur site de vente et d'installation de pneus. Remédiation RGAA/WCAG 2.1 AA sur des dizaines de composants existants : navigation clavier, accordéons, onglets, carrousel, formulaires multi-étapes, localisateur de garages, modales et annonceur ARIA global.",
    challenge:
      "YepGarage est une plateforme SaaS Vue 3 déjà en production : des garages y créent leur site de vente et de pose de pneus. Ses composants (carrousel, modales, onglets, formulaires) n'avaient pas été pensés pour l'accessibilité. Il fallait les rendre conformes RGAA / WCAG 2.1 AA sans changer le design ni casser les fonctionnalités, sur un site disponible en plusieurs langues.",
    solution:
      "J'ai repris les composants un par un : navigation au clavier (onglets, accordéons), boutons sémantiques à la place des liens et blocs cliquables, panneaux latéraux rendus inertes quand ils sont fermés, annonceur ARIA global pour les changements d'état, libellés d'accessibilité centralisés dans un seul fichier.\n\nPour que ça tienne dans le temps : règles de lint d'accessibilité bloquantes à chaque commit, tests Vitest dédiés, et vérification manuelle au lecteur d'écran Orca (Linux) avec un contrôle croisé Chrome / Firefox.",
    result:
      "Remédiation livrée sur la barre de navigation, les accordéons, les onglets, les modales, le fil d'Ariane, le carrousel, le localisateur de garages et les formulaires. Un contrôle automatique empêche désormais les régressions d'accessibilité, et les conventions sont documentées pour l'équipe.",
    technologies: ["Vue 3", "TypeScript", "RGAA / WCAG 2.1 AA", "Vitest", "ESLint (vuejs-accessibility)", "Husky", "Hooper", "i18n"],
    // Illustration : Euromaster.ro (site YepGarage) + score Lighthouse accessibilité 100
    cover: "/recentprojects/tyredating-cover.webp",
    coverCredit: "Capture d'Euromaster.ro (YepGarage)",
    coverCreditUrl: "https://www.euromaster.ro/",
    image: {
      light: "/projectsoon.png",
      dark: "/projectsoon.png",
    },
    difficulty: "Professionnel",
    duration: "Mai – octobre 2026",
    category: "E-commerce",
    status: "Case study pro",
    impact: "RGAA/WCAG 2.1 AA · gate CI a11y · tests Orca · conformité RGAA 30 → 52 % (mai–oct. 2026)",
    place: "Lyon",
    coords: { lat: 45.764, lon: 4.836 },
    startDate: "Mai 2026",
    profile: [18, 22, 30, 28, 42, 55, 50, 68, 76, 72, 84, 80, 88],
    milestones: [
      { label: "Départ", detail: "Base Vue 3 fraîchement migrée" },
      { label: "Audit", detail: "Composant par composant" },
      { label: "Remédiation", detail: "Clavier, ARIA, sémantique" },
      { label: "Garde-fous", detail: "Lint a11y, tests, Orca" },
    ],
    stats: [
      { value: "1", label: "annonceur ARIA global, en singleton" },
      { value: "CI", label: "lint accessibilité bloquant à chaque commit (Husky)" },
    ],
  },
  {
    id: "coachflow",
    title: "CoachFlow",
    tagline: "Plateforme LMS gamifiée · 6 phases · 82 leçons · certification",
    role: "Développeur Front-End Vue.js, Full-Stack sur ce projet",
    description:
      "Plateforme de formation en ligne complète pour coachs sportifs. Parcours structuré en 6 phases et 82 leçons, système de gamification (XP, niveaux, badges, streak), dashboard apprenant, communauté, certification LinkedIn-ready et panel d'administration. Stack React 18 + Supabase déployée sur Vercel.",
    challenge:
      "Un coach sportif débutant a besoin d'un parcours structuré pour devenir professionnel, et de rester motivé pendant plusieurs semaines. Il fallait une expérience d'apprentissage qui donne envie de continuer.",
    solution:
      "J'ai conçu et développé la plateforme (React 18, TypeScript, Vite, Supabase) : un parcours de 6 phases et 82 leçons (vidéo, PDF, quiz, projets réels), une gamification (points d'expérience, 5 niveaux, badges, défis hebdomadaires, classement), une certification partageable sur LinkedIn et un panneau d'administration pour gérer le contenu.",
    result:
      "Plateforme déployée et fonctionnelle, avec le parcours complet de 82 leçons sur 14 semaines. Projet personnel : aucune mesure d'usage.",
    technologies: ["React 18", "TypeScript", "Vite", "Supabase", "shadcn/ui", "Framer Motion", "React Query", "Tailwind CSS"],
    // Illustration : accueil SportFlow dans une fenêtre sur fond topo
    cover: "/recentprojects/coachflow-cover.webp",
    coverCredit: "Visuel d'accueil de SportFlow",
    coverCreditUrl: "https://with-coachflow.vercel.app",
    image: {
      light: "/recentprojects/coachflow-hero.webp",
      dark: "/recentprojects/coachflow-hero.webp",
    },
    link: "https://with-coachflow.vercel.app/",
    code: "https://github.com/adrien-neyron/CoachFlow",
    difficulty: "Professionnel",
    duration: "3 semaines",
    category: "LMS",
    status: "En production",
    impact: "82 leçons · gamification complète · certification LinkedIn",
  },
  {
    id: "runfit-advisor",
    title: "RunFit Advisor",
    tagline: "Recommandation de chaussures running par algo de scoring",
    role: "Développeur Front-End Vue.js, Full-Stack sur ce projet",
    description:
      "Application web de recommandation personnalisée de chaussures de running et trail. Questionnaire morphologique et sportif, algo de scoring, interface swipe, authentification, liens d'affiliation multi-réseaux — déployée et en production.",
    challenge:
      "Choisir une chaussure de running ou de trail parmi des centaines de modèles est difficile, et les comparateurs existants personnalisent peu selon la morphologie du coureur.",
    solution:
      "J'ai construit un moteur de recommandation à partir d'un profil complet (morphologie, niveau, terrain, distance) : questionnaire, algorithme de scoring, interface « swipe » pour affiner les préférences, authentification Supabase, synchronisation automatique du catalogue par tâches planifiées, liens affiliés (Awin, CJ, Amazon). Stack : Nuxt 3, Vue 3, TypeScript.",
    result:
      "Application déployée et opérationnelle, catalogue synchronisé automatiquement, liens affiliés actifs. Projet personnel : aucune mesure d'audience.",
    technologies: ["Nuxt 3", "Vue 3", "TypeScript", "Supabase", "PostgreSQL", "Prisma", "Tailwind CSS", "Nitro"],
    // Illustration : accueil RunMatch dans une fenêtre sur fond topo
    cover: "/recentprojects/runfit-cover.webp",
    coverCredit: "Visuel d'accueil de RunMatch",
    coverCreditUrl: "https://runfit-advisor.vercel.app",
    image: {
      light: "/recentprojects/runfit-hero.webp",
      dark: "/recentprojects/runfit-hero.webp",
    },
    link: "https://runfit-advisor.vercel.app/",
    difficulty: "Professionnel",
    duration: "2 mois",
    category: "IA",
    status: "En production",
    impact: "En production — algo de scoring + auth + affiliation",
  },
  {
    id: "job-search-automator",
    title: "Job Search Automator",
    tagline: "Pipeline d'automatisation de recherche d'emploi avec IA",
    role: "Développeur & Architecte automation",
    description:
      "Pipeline complet de recherche d'emploi automatisée : scraping Playwright des offres, enrichissement Claude API (scoring, extraction de critères), génération de lettres de motivation personnalisées, dashboard React pour review humaine, synchronisation Airtable.",
    challenge:
      "La recherche d'emploi à la main prend du temps : veille quotidienne, tri des offres, lettres de motivation adaptées. L'objectif était d'automatiser sans perdre la pertinence ni le contrôle humain.",
    solution:
      "J'ai orchestré le pipeline avec Make.com : collecte des offres avec Playwright, scoring de pertinence et rédaction de lettres avec l'API Claude, suivi dans Airtable, et un tableau de bord React où je valide chaque candidature avant envoi.",
    result:
      "Pipeline opérationnel, projet encore en cours. Gain de temps estimé à environ 80 % par candidature (estimation personnelle, 2026, non mesurée). La validation humaine avant envoi préserve la qualité.",
    technologies: ["Make.com", "Claude API", "Playwright", "React", "Airtable", "Node.js", "TypeScript"],
    cover: "https://images.unsplash.com/photo-1595327656903-2f54e37ce09b?w=1600&q=80&auto=format&fit=crop",
    coverCredit: "I'M ZION / Unsplash",
    coverCreditUrl: "https://unsplash.com/photos/rVcxGBT80j8",
    image: { light: "/projectsoon.png", dark: "/projectsoon.png" },
    difficulty: "Professionnel",
    duration: "3 semaines",
    category: "Automatisation",
    status: "En cours",
    impact: "-80 % temps de candidature (estimation) · human-in-the-loop",
  },
  {
    id: "dgfip-outil-metier",
    title: "Outil Métier DGFiP",
    tagline: "Interface SI Vue.js 3 · -50% temps de traitement",
    role: "Développeur Front-End Vue.js, Full-Stack sur ce projet (mission de 2 ans)",
    description:
      "Application métier interne déployée à la Direction Générale des Finances Publiques. Interface Vue.js 3 avec backend FastAPI, CI/CD GitLab, intégrée dans le SI existant. Résultat : -50% sur le temps de traitement des processus ciblés.",
    challenge:
      "Des agents de la DGFiP traitaient à la main des configurations techniques répétitives, avec des outils vieillissants, pour intégrer de nouveaux projets. Il fallait moderniser ce traitement sans déstabiliser le système d'information en place, dans un cadre réglementé.",
    solution:
      "J'ai développé l'interface (Vue.js 3, Vuex) connectée à l'API REST de GitLab et à une API FastAPI (Python), avec un pipeline de déploiement GitLab CI/CD, des tests unitaires et d'intégration, et une interface pensée à partir des usages réels des agents.",
    result:
      "Le temps de traitement des processus ciblés a baissé de 50 %. L'application est en production depuis 2 ans.",
    technologies: ["Vue.js 3", "TypeScript", "Vuex", "FastAPI", "Python", "GitLab CI/CD", "PostgreSQL"],
    cover: "https://images.unsplash.com/photo-1680992044138-ce4864c2b962?w=1600&q=80&auto=format&fit=crop",
    coverCredit: "Tyler / Unsplash",
    coverCreditUrl: "https://unsplash.com/photos/vSprjjDbu60",
    image: { light: "/recentprojects/dgfip-hero.png", dark: "/recentprojects/dgfip-hero.png" },
    difficulty: "Professionnel",
    duration: "2 ans",
    category: "SI",
    status: "Case study pro",
    impact: "-50% temps de traitement · SI public · 2 ans en prod",
    place: "Paris",
    coords: { lat: 48.857, lon: 2.352 },
    milestones: [
      { label: "Départ", detail: "Processus manuels" },
      { label: "Conception", detail: "UX centrée agents" },
      { label: "Livraison", detail: "CI/CD GitLab" },
      { label: "Arrivée", detail: "−50 % de temps" },
    ],
    stats: [
      { value: "−50 %", label: "de temps de traitement sur les processus ciblés" },
      { value: "2 ans", label: "en production dans le SI de la DGFiP" },
    ],
  },
  {
    id: "dressmeup",
    title: "DressMeUp",
    tagline: "Application mobile pour composer ses tenues · Expo SDK 57 · version web en ligne",
    role: "Développeur Front-End Vue.js, Full-Stack sur ce projet",
    description:
      "Application de garde-robe numérique : on photographie ses vêtements, on les classe (type, couleur, marque, saison, événement) puis on compose et enregistre des tenues, avec des favoris. Front React Native (Expo) disponible dans Expo Go et en version web, API Express et base MongoDB Atlas, images hébergées sur Cloudinary.",
    challenge:
      "L'application mobile (garde-robe numérique) ne pouvait s'essayer qu'en l'installant. Pour la rendre utilisable par n'importe qui, il fallait la faire passer à Expo SDK 57 (Expo Go ne gère que la dernière version), l'adapter au web et ouvrir la base de données à un déploiement sans serveur dédié.",
    solution:
      "J'ai migré Expo SDK 54 → 57 (React Native 0.86, React 19) et remplacé expo-router, devenu incompatible. J'ai exporté une version web statique avec un cadre mobile de 430 px, déployé l'API Express comme fonction Vercel connectée à MongoDB Atlas, et mis en place le déploiement continu (chaque push redéploie le front).",
    result:
      "L'application s'ouvre dans un navigateur sans installation, et sur téléphone via Expo Go. Front et API sont déployés séparément sur Vercel.",
    technologies: ["React Native", "Expo SDK 57", "Node.js", "Express", "MongoDB Atlas", "Mongoose", "Cloudinary", "Vercel"],
    image: { light: "/projectsoon.png", dark: "/projectsoon.png" },
    link: "https://dressmeup-frontend.vercel.app",
    code: "https://github.com/adrien-neyron/dressMeUp-frontend",
    difficulty: "Side Project",
    duration: "Projet de 2023, remis en ligne en octobre 2026",
    category: "Mobile",
    status: "En production",
    impact: "App mobile + web · Expo SDK 57 · API Express · déploiement continu",
    startDate: "2023",
  },
];
