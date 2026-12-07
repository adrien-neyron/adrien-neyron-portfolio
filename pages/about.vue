<script setup lang="ts">
import { MapPin, Download, Mail } from "lucide-vue-next";
import { useProfileStore } from "~/stores/profile";
import { useStagesStore } from "~/stores/stages";

usePageSeo({
  title: "Le parcours — Profil | Adrien Neyron",
  description: "Onze ans de formation et de management, puis cinq ans de développement front-end : le parcours, la méthode, les valeurs et la stack d'Adrien Neyron.",
});

const profileStore = useProfileStore();
// 07/12/2026 : ville et région vides dans le profil → plus de « , » orpheline ; rien n'est affiché tant que /admin › Profil ne les renseigne pas
const placeLabel = computed(() => [profileStore.profile.location?.city, profileStore.profile.location?.region].map((v) => (v ?? "").trim()).filter(Boolean).join(", "));
profileStore.fetchProfile();

const hovered = ref(false);

// Chronologie unique : les mêmes étapes que la trace de l'accueil (/admin › Étapes, repli data/stages.ts).
const stagesStore = useStagesStore();
await useAsyncData("about-stages", async () => {
  await stagesStore.fetchStages();
  return true;
});
const KIND_STYLE: Record<string, { icon: string; color: string }> = {
  depart:  { icon: "🏃", color: "var(--color-secondary)" },
  etape:   { icon: "🚀", color: "var(--color-accent)" },
  bivouac: { icon: "💡", color: "var(--color-highlight)" },
  final:   { icon: "🧭", color: "var(--color-accent)" },
};
const timeline = computed(() =>
  [...stagesStore.stages]
    .sort((a, b) => a.order - b.order)
    .map((s) => ({
      period: s.period,
      title: s.title,
      place: s.place,
      description: s.summary,
      ...(KIND_STYLE[s.kind] ?? KIND_STYLE.etape),
    })),
);

// Méthode : quatre habitudes de travail, chacune vérifiable dans le dépôt (docs/tests.md, docs/charte-graphique.md).
const method = [
  { title: "Mesurer avant d'agir", description: "Lighthouse et axe-core avant et après chaque lot ; une régression de contraste fait échouer l'intégration continue." },
  { title: "L'accessibilité dans le HTML", description: "Le contenu est toujours du HTML : la 3D reste décorative, avec une vue statique et le clavier partout." },
  { title: "Des conventions partagées", description: "Jetons de couleur plutôt que valeurs brutes, composants réutilisables, identifiants de test stables." },
  { title: "Documenter chaque étape", description: "Une fonctionnalité sans documentation n'est pas terminée : choix, raisons et limites sont écrits dans le dépôt." },
];

const values = [
  {
    icon: "⛰️",
    title: "L'Endurance",
    description: "La régularité avant les sprints : tests et conventions pour que le code reste lisible et que les projets vivent dans la durée.",
  },
  {
    icon: "🎯",
    title: "La Précision",
    description: "Focus visible, contrastes mesurés, états de chaque composant : sur le trail comme en dev, les détails font la différence.",
  },
  {
    icon: "🗺️",
    title: "La Vision",
    description: "Je pars du besoin de l'équipe et de l'utilisateur avant de choisir l'outil : des fonctionnalités utiles, pas seulement techniques.",
  },
];

const skills = {
  Frontend:  ["Vue.js", "Nuxt 3", "TypeScript", "Tailwind CSS", "Three.js", "TresJS", "GSAP"],
  Backend:   ["Node.js", "Express.js", "PostgreSQL", "MongoDB", "Mongoose", "REST API"],
  Outils:    ["Git", "Figma", "Make", "Resend", "Pinia", "Vite", "Stripe"],
  IA:        ["Claude / Anthropic", "GPT-4 / OpenAI", "Cursor", "Midjourney", "Perplexity"],
};
</script>

<template>
  <div class="min-h-screen py-20 px-6 sm:px-12 lg:px-20">
    <div class="max-w-5xl mx-auto">
      <TrailBackToScene scene="randonneur" />

      <!-- Hero about -->
      <UiAnimatedSection>
        <div class="flex flex-col md:flex-row gap-10 items-center mb-16">
          <!-- Photo interactive -->
          <!-- eslint-disable-next-line vuejs-accessibility/mouse-events-have-key-events -- le survol n'est qu'un confort : le clic, l'Entrée et l'Espace font la même chose (aria-pressed) -->
          <button
            type="button"
            class="relative w-56 h-56 shrink-0 cursor-pointer block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent)]"
            :aria-pressed="hovered"
            aria-label="Afficher ma photo"
            @click="hovered = !hovered"
            @mouseenter="hovered = true"
            @mouseleave="hovered = false"
          >
            <NuxtImg
              src="/sculpture.webp"
              alt=""
              class="w-full h-full object-contain rounded-2xl border border-[var(--color-accent)]/20"
            />
            <Transition
              enter-active-class="transition-all duration-(--t-scene) ease-(--ease)"
              enter-from-class="opacity-0 scale-95"
              enter-to-class="opacity-100 scale-100"
              leave-active-class="transition-all duration-(--t-ui) ease-(--ease)"
              leave-from-class="opacity-100 scale-100"
              leave-to-class="opacity-0 scale-95"
            >
              <div v-if="hovered" class="absolute inset-0">
                <NuxtImg
                  :src="profileStore.profile.pictureUrl"
                  alt="Adrien Neyron"
                  class="w-full h-full object-cover rounded-2xl border border-[var(--color-accent)]/30 shadow-lg"
                />
              </div>
            </Transition>
          </button>

          <!-- Identité -->
          <div>
            <span class="text-xs font-mono text-[var(--color-accent)] uppercase tracking-widest">Le Randonneur</span>
            <p class="font-mono text-xs uppercase tracking-[0.14em] text-(--color-accent) mb-3">Le parcours · Expérience et profil</p>
            <h1 class="text-3xl sm:text-5xl font-bold text-[var(--color-text)] mt-2 mb-3">
              Adrien Neyron
            </h1>
            <p class="text-[var(--color-accent)] font-medium mb-4">
              {{ profileStore.profile.label || "Développeur Web × Formateur × Passionné Trail" }}
            </p>
            <div class="flex items-center gap-2 text-sm text-[var(--color-muted)] mb-4">
              <MapPin :size="14" aria-hidden="true" />
              <template v-if="placeLabel">{{ placeLabel }}<span class="w-px h-3 bg-[var(--color-muted)]/40 mx-1" /></template>
              5 ans de développement · 11 ans de formation et de management
            </div>
            <p class="text-sm text-[var(--color-text)]/70 leading-relaxed max-w-lg">
              {{ profileStore.profile.description }}
            </p>
            <div class="flex gap-3 mt-6">
              <a
                :href="profileStore.profile.cvUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="button-empty px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2"
              >
                <Download :size="14" aria-hidden="true" />
                CV
              </a>
              <NuxtLink
                to="/contact"
                class="button-accent px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2"
              >
                <Mail :size="14" aria-hidden="true" />
                Me contacter
              </NuxtLink>
            </div>
          </div>
        </div>
      </UiAnimatedSection>

      <!-- Mon histoire -->
      <UiAnimatedSection v-if="profileStore.profile.about?.length">
        <div class="mb-16">
          <h2 class="text-xl font-bold text-[var(--color-text)] mb-4">Mon histoire</h2>
          <p v-if="profileStore.profile.summary" class="text-sm text-[var(--color-accent)] font-medium mb-4">
            {{ profileStore.profile.summary }}
          </p>
          <div class="flex flex-col gap-4 max-w-3xl">
            <p
              v-for="(paragraph, i) in profileStore.profile.about"
              :key="i"
              class="text-sm text-[var(--color-text)]/70 leading-relaxed"
            >
              {{ paragraph }}
            </p>
          </div>
        </div>
      </UiAnimatedSection>

      <!-- Timeline -->
      <UiAnimatedSection>
        <div class="mb-16">
          <h2 class="text-xl font-bold text-[var(--color-text)] mb-8">Le parcours</h2>
          <div class="relative">
            <!-- Ligne verticale -->
            <div class="absolute left-5 top-3 bottom-3 w-px bg-[var(--color-accent)]/20 hidden sm:block" aria-hidden="true" />

            <div class="flex flex-col gap-8">
              <div
                v-for="(step, i) in timeline"
                :key="i"
                class="flex gap-6 items-start"
              >
                <div
                  class="shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-lg z-10 border-2"
                  :style="{ borderColor: step.color, background: 'var(--color-surface)' }"
                >
                  <span aria-hidden="true">{{ step.icon }}</span>
                </div>
                <div class="trail-card p-5 flex-1">
                  <p v-if="step.period || step.place" class="text-xs font-mono text-[var(--color-muted)] mb-1">{{ [step.period, step.place].filter(Boolean).join(" · ") }}</p>
                  <h3 class="font-semibold text-[var(--color-text)] mb-2">{{ step.title }}</h3>
                  <p class="text-sm text-[var(--color-text)]/70 leading-relaxed whitespace-pre-line">{{ step.description }}</p>   <!-- 07/12/2026 : retours à la ligne saisis dans /admin › Étapes conservés (avant : listes collées en un bloc) -->
                </div>
              </div>
            </div>
          </div>
        </div>
      </UiAnimatedSection>

      <!-- Méthode -->
      <UiAnimatedSection>
        <div class="mb-16">
          <h2 class="text-xl font-bold text-[var(--color-text)] mb-6">Ma méthode</h2>
          <ol class="grid grid-cols-1 sm:grid-cols-2 gap-5 list-none p-0">
            <li v-for="(m, i) in method" :key="m.title" class="trail-card p-5">
              <p class="text-xs font-mono text-[var(--color-accent)] mb-1">0{{ i + 1 }}</p>
              <h3 class="font-semibold text-[var(--color-text)] mb-2">{{ m.title }}</h3>
              <p class="text-sm text-[var(--color-text)]/70 leading-relaxed">{{ m.description }}</p>
            </li>
          </ol>
        </div>
      </UiAnimatedSection>

      <!-- Valeurs -->
      <UiAnimatedSection>
        <div class="mb-16">
          <h2 class="text-xl font-bold text-[var(--color-text)] mb-6">Ce qui me différencie</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div
              v-for="value in values"
              :key="value.title"
              class="trail-card p-6 text-center"
            >
              <span class="text-4xl block mb-3">{{ value.icon }}</span>
              <h3 class="font-semibold text-[var(--color-text)] mb-2">{{ value.title }}</h3>
              <p class="text-xs text-[var(--color-text)]/75 leading-relaxed">{{ value.description }}</p>
            </div>
          </div>
        </div>
      </UiAnimatedSection>

      <!-- Compétences -->
      <UiAnimatedSection>
        <div>
          <h2 class="text-xl font-bold text-[var(--color-text)] mb-6">Stack & Compétences</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div
              v-for="(techs, category) in skills"
              :key="category"
              class="trail-card p-5"
            >
              <h3 class="text-xs font-mono text-[var(--color-accent)] uppercase tracking-widest mb-3">{{ category }}</h3>
              <div class="flex flex-wrap gap-1.5">
                <UiTechBadge
                  v-for="tech in techs"
                  :key="tech"
                  :label="tech"
                />
              </div>
            </div>
          </div>
        </div>
      </UiAnimatedSection>

    </div>
  </div>
</template>
