import { defineStore } from "pinia";
import resume from "~/data/resume.json";

export interface ProfileLocation {
  address?: string;
  postalCode?: string;
  city?: string;
  country?: string;
  countryCode?: string;
  region?: string;
}

export interface ProfileSocial {
  network: string;
  username: string;
  url: string;
  icon?: string;
}

export interface Profile {
  name: string;
  label: string;
  email: string;
  phone?: string;
  heroTitle?: string;
  job1?: string;
  job2?: string;
  description?: string;
  summary?: string;
  headerSubtitle?: string;
  about: string[];
  pictureUrl?: string;
  cvUrl?: string;
  bookingUrl?: string;
  loopLead?: string;
  loopFacts?: string;
  loopEyebrow?: string;
  loopTitle?: string;
  loopLede?: string;
  loopDialName?: string;
  loopDialRole?: string;
  loopDialXpLabel?: string;
  loopDialXpValue?: string;
  loopToolsEyebrow?: string;
  loopToolsTitle?: string;
  loopToolsLede?: string;
  loopMapEyebrow?: string;
  loopMapTitle?: string;
  loopServicesTitle?: string;
  loopServicesNote?: string;
  loopServices?: { title: string; lead?: string; text: string; tags: string[]; priority?: boolean; items?: string[]; examples?: string; more?: string; cta?: string; kicker?: string; stack?: string; points?: string[]; refs?: string }[];
  trailStats?: { value: string; label: string }[];   // bandeau de chiffres de /projects
  url?: string;
  keywords?: string;
  location: ProfileLocation;
  profiles: ProfileSocial[];
}

// Valeurs par défaut : resume.json (déjà en place) + les textes qui étaient
// codés en dur dans AboutSection.vue / AppHeader.vue avant ce chantier.
// Servent à la fois de fallback public (si Mongo est vide/en pause) et de
// pré-remplissage du formulaire admin au tout premier enregistrement.
export const staticProfileFallback: Profile = {
  name: resume.basics.name,
  label: resume.basics.label,
  email: resume.basics.email,
  phone: resume.basics.phone,
  heroTitle: "Développeur spécialisé sport & outdoor",
  job1: resume.basics.job1,
  job2: resume.basics.job2,
  description: resume.basics.description,
  summary: resume.basics.summary,
  headerSubtitle: "Front-end · Vue 3 / TypeScript · Accessibilité RGAA",
  about: [
    "Je suis Adrien Neyron, développeur front-end spécialisé en Vue 3 et TypeScript, avec une pratique fullstack (Node.js, FastAPI) et l'accessibilité RGAA/WCAG au cœur de ma façon de coder. Ma passion pour le code me pousse à créer des solutions innovantes qui résolvent de vrais problèmes.",
    "Avec un solide bagage en gestion et un sens aigu de la résolution de problèmes, j'apporte une perspective unique à chaque projet. Je combine un code propre avec une réflexion UX/UI pour créer des applications à la fois fonctionnelles et agréables à utiliser.",
    "Tailwind CSS et Bootstrap sont mes outils de prédilection pour des interfaces responsives. J'explore aussi Three.js, @vueuse/motion et TresJS pour donner vie à mes créations.",
    "Passionné par l'apprentissage et l'innovation, j'aime relever des défis et transformer des idées en expériences numériques fluides et interactives.",
  ],
  // Bandeau de chiffres de /projects (repris des étapes : Départ, Étape 02, Étape 03)
  trailStats: [
    { value: "30 → 52 %", label: "de conformité RGAA" },
    { value: "100+", label: "sites clients corrigés" },
    { value: "−50 %", label: "de temps de traitement" },
    { value: "500+", label: "personnes formées" },
  ],
  pictureUrl: "/profile.png",
  cvUrl: "/CV_Adrien_Neyron.pdf",
  url: resume.basics.url,
  keywords: resume.basics.keywords,
  location: resume.basics.location,
  profiles: resume.basics.profiles,
};

export const useProfileStore = defineStore("profile", () => {
  const profile = ref<Profile>(staticProfileFallback);
  const loading = ref(false);
  const error   = ref<string | null>(null);
  const loaded  = ref(false);

  // `force` permet de recharger même si déjà chargé une fois dans la session —
  // nécessaire après un enregistrement admin, sinon les pages publiques
  // gardent en mémoire (store Pinia partagé sur toute la SPA) le profil
  // chargé avant la modification tant qu'aucun rechargement complet de page
  // n'a lieu (la navigation client-side ne recrée pas le store).
  async function fetchProfile(force = false) {
    if (loaded.value && !force) return;
    loading.value = true;
    error.value   = null;
    try {
      const result = await $fetch<Profile | null>("/api/profile");
      profile.value = result ? { ...staticProfileFallback, ...result } : staticProfileFallback;
    } catch {
      profile.value = staticProfileFallback;
      error.value = "Impossible de charger le profil.";
    } finally {
      loading.value = false;
      loaded.value  = true;
    }
  }

  return { profile, loading, error, fetchProfile };
});
