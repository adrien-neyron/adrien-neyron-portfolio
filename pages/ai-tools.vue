<script setup lang="ts">
import { Cpu, ArrowRight } from "lucide-vue-next";
import { useAiToolsStore } from "~/stores/aiTools";

usePageSeo({
  title: "L'atelier — Outils développés | Adrien Neyron",
  description: "Les outils développés par Adrien Neyron : applications et utilitaires pour le trail, la formation et l'automatisation.",
});

const aiToolsStore = useAiToolsStore();
aiToolsStore.fetchAiTools();

type Category = "Tous" | "Productivité" | "Création" | "Analyse" | "Automatisation";
const categories: Category[] = ["Tous", "Productivité", "Création", "Analyse", "Automatisation"];
const activeFilter = ref<Category>("Tous");

const filtered = computed(() =>
  activeFilter.value === "Tous"
    ? aiToolsStore.tools
    : aiToolsStore.tools.filter((t) => t.category === activeFilter.value)
);
</script>

<template>
  <div class="min-h-screen py-20 px-6 sm:px-12 lg:px-20">
    <div class="max-w-6xl mx-auto">
      <TrailBackToScene scene="equiper" />

      <!-- Header -->
      <UiAnimatedSection>
        <div class="mb-12">
          <div class="flex items-center gap-2 mb-3">
            <Cpu :size="16" class="text-[var(--color-accent)]" aria-hidden="true" />
            <span class="text-xs font-mono text-[var(--color-accent)] uppercase tracking-widest">Intelligence artificielle</span>
          </div>
          <p class="font-mono text-xs uppercase tracking-[0.14em] text-(--color-accent) mb-3">L'atelier · Expertise, services et outils</p>
          <h1 class="text-3xl sm:text-5xl font-bold text-[var(--color-text)] mb-3">
            Outils développés
          </h1>
          <p class="text-[var(--color-muted)] max-w-2xl leading-relaxed text-sm sm:text-base">
            Les outils d'intelligence artificielle que j'intègre dans mes projets et que je propose à mes clients
            pour <strong class="text-[var(--color-text)]">automatiser, accélérer et amplifier</strong> leur activité.
          </p>
        </div>
      </UiAnimatedSection>

      <!-- Intro value prop -->
      <UiAnimatedSection>
        <div class="trail-card p-6 mb-10 flex flex-col sm:flex-row gap-6 items-start">
          <span class="text-4xl shrink-0" aria-hidden="true">🗺️</span>
          <div>
            <h2 class="font-semibold text-[var(--color-text)] mb-2">Pourquoi intégrer l'IA dans votre business ?</h2>
            <p class="text-sm text-[var(--color-text)]/70 leading-relaxed">
              L'IA n'est pas une tendance — c'est un équipement. Comme un GPS sur le trail, elle ne remplace pas
              votre expertise, elle l'amplifie. Je sélectionne et intègre les outils les plus adaptés à votre
              contexte pour des gains de temps concrets et mesurables.
            </p>
          </div>
        </div>
      </UiAnimatedSection>

      <!-- Nouveau : outil trail -->
      <UiAnimatedSection>
        <NuxtLink
          to="/outils/allure-denivele"
          class="trail-card p-6 mb-10 flex flex-col sm:flex-row gap-6 items-start group"
        >
          <span class="text-4xl shrink-0" aria-hidden="true">⛰️</span>
          <div class="flex-1">
            <h2 class="font-semibold text-[var(--color-text)] mb-2 flex items-center gap-2">
              Calculateur d'allure trail (D+/D-)
              <ArrowRight :size="14" aria-hidden="true" class="group-hover:translate-x-0.5 transition-transform" />
            </h2>
            <p class="text-sm text-[var(--color-text)]/70 leading-relaxed">
              Un outil que j'ai construit pour mes propres sorties : estimez votre temps de course en tenant compte du
              vrai dénivelé du parcours, pas seulement d'une allure à plat.
            </p>
          </div>
        </NuxtLink>
      </UiAnimatedSection>

      <UiAnimatedSection>
        <NuxtLink
          to="/outils/coach-course"
          class="trail-card p-6 mb-10 flex flex-col sm:flex-row gap-6 items-start group"
        >
          <span class="text-4xl shrink-0" aria-hidden="true">👟</span>
          <div class="flex-1">
            <h2 class="font-semibold text-[var(--color-text)] mb-2 flex items-center gap-2">
              Coach de course adaptatif
              <ArrowRight :size="14" aria-hidden="true" class="group-hover:translate-x-0.5 transition-transform" />
            </h2>
            <p class="text-sm text-[var(--color-text)]/70 leading-relaxed">
              Un démonstrateur d'agent IA : les règles construisent votre semaine, l'IA l'explique. Il s'adapte à une séance
              manquée, une semaine chargée ou un coup de fatigue, et s'arrête dès qu'une douleur est signalée.
            </p>
          </div>
        </NuxtLink>
      </UiAnimatedSection>

      <!-- Filtres -->
      <UiAnimatedSection>
        <div class="flex flex-wrap gap-2 mb-8" role="group" aria-label="Filtrer par catégorie">
          <button
            v-for="cat in categories"
            :key="cat"
            :class="[
              'px-4 py-1.5 rounded-full text-xs font-medium border transition-all duration-(--t-ui)',
              activeFilter === cat
                ? 'bg-[var(--color-accent)] text-[var(--color-on-accent)] border-[var(--color-accent)]'
                : 'bg-transparent text-[var(--color-muted)] border-[var(--color-accent)]/20 hover:border-[var(--color-accent)]/50 hover:text-[var(--color-accent)]',
            ]"
            @click="activeFilter = cat"
          >
            {{ cat }}
          </button>
        </div>
      </UiAnimatedSection>

      <!-- Grille d'outils -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
        <UiAnimatedSection
          v-for="tool in filtered"
          :key="tool.id ?? tool.slug"
        >
          <UiAiToolCard :tool="tool" />
        </UiAnimatedSection>
      </div>

      <!-- CTA -->
      <UiAnimatedSection>
        <div class="trail-card p-8 text-center">
          <h2 class="text-xl font-bold text-[var(--color-text)] mb-3">
            Vous voulez intégrer l'IA dans votre business ?
          </h2>
          <p class="text-sm text-[var(--color-text)]/70 mb-6 max-w-md mx-auto">
            Audit, sélection d'outils, intégration sur mesure et formation de votre équipe.
            Discutons de ce qui a du sens pour votre contexte.
          </p>
          <NuxtLink
            to="/contact"
            class="button-accent px-8 py-3 rounded-2xl font-semibold text-sm inline-flex items-center gap-2 group"
          >
            Discutons de votre projet IA
            <ArrowRight :size="16" aria-hidden="true" class="group-hover:translate-x-0.5 transition-transform" />
          </NuxtLink>
        </div>
      </UiAnimatedSection>

    </div>
  </div>
</template>
