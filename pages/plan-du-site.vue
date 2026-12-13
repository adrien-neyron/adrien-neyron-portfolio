<script setup lang="ts">
import { NAV_STEPS, NAV_SECONDARY, sceneHref } from "~/data/navigation";

usePageSeo({
  title: "Plan du site | Adrien Neyron",
  description: "Plan du site : toutes les pages du portfolio d'Adrien Neyron, du parcours à l'accueil aux pages légales.",
});

const extra = [
  { label: "Calculateur d'allure et de dénivelé", path: "/outils/allure-denivele" },
  { label: "Coach de course adaptatif", path: "/outils/coach-course" },
];
const legal = [
  { label: "Mentions légales", path: "/mentions-legales" },
  { label: "Déclaration d'accessibilité", path: "/accessibilite" },
];
</script>

<template>
  <div class="min-h-screen py-20 px-6 sm:px-12 lg:px-20">
    <article class="max-w-3xl mx-auto sitemap">
      <p class="font-mono text-xs uppercase tracking-[0.14em] text-[var(--color-accent)] mb-4">Navigation</p>
      <h1 class="text-3xl sm:text-5xl text-[var(--color-text)] mb-10">Plan du site</h1>

      <section aria-labelledby="plan-parcours">
        <h2 id="plan-parcours">Le parcours</h2>
        <p>L'accueil est un parcours en cinq étapes. Chaque étape a une page de détail.</p>
        <ol>
          <li v-for="(step, i) in NAV_STEPS" :key="step.metaphor">
            <span class="num" aria-hidden="true">0{{ i + 1 }}</span>
            <a :href="sceneHref(step)">{{ step.metaphor }}</a>
            <span class="desc">&nbsp;: {{ step.label }}</span>
            <ul v-if="step.links.some((l) => l.path !== '/')">
              <li v-for="link in step.links.filter((l) => l.path !== '/')" :key="link.path">
                <NuxtLink :to="link.path">{{ link.label }}</NuxtLink>
              </li>
            </ul>
          </li>
        </ol>
      </section>

      <section aria-labelledby="plan-hors">
        <h2 id="plan-hors">Hors parcours</h2>
        <ul>
          <li v-for="link in NAV_SECONDARY.links" :key="link.path"><NuxtLink :to="link.path">{{ NAV_SECONDARY.metaphor }}</NuxtLink><span class="desc"> : {{ NAV_SECONDARY.label }}</span></li>
          <li v-for="link in extra" :key="link.path"><NuxtLink :to="link.path">{{ link.label }}</NuxtLink></li>
        </ul>
      </section>

      <section aria-labelledby="plan-legal">
        <h2 id="plan-legal">Informations légales</h2>
        <ul>
          <li v-for="link in legal" :key="link.path"><NuxtLink :to="link.path">{{ link.label }}</NuxtLink></li>
        </ul>
      </section>
    </article>
  </div>
</template>

<style scoped>
.sitemap h2 { font-size: var(--fs-20); font-weight: 700; color: var(--color-text); margin: 2.25rem 0 .75rem; }
.sitemap p { color: var(--color-text); opacity: .85; line-height: 1.7; margin-bottom: .75rem; }
.sitemap ol, .sitemap ul { list-style: none; padding: 0; margin: 0; }
.sitemap li > ul { margin: 0 0 .5rem 2.25rem; }
.sitemap ol > li { display: flex; flex-wrap: wrap; align-items: center; }
.sitemap ol > li > ul { flex-basis: 100%; }
.sitemap a { display: inline-flex; align-items: center; min-height: 44px; color: var(--color-accent); text-decoration: underline; text-underline-offset: 3px; }
.sitemap .num { font-family: var(--font-mono, ui-monospace, monospace); font-size: var(--fs-12); width: 2.25rem; color: var(--color-muted); text-decoration: none; }
.sitemap .desc { color: var(--color-muted); }
</style>
