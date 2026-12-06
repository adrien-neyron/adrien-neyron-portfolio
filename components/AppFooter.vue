<script setup lang="ts">
import { NAV_LINKS } from "~/data/navigation";
const year = new Date().getFullYear();

// Liens de navigation + pages légales (mentions légales et déclaration d'accessibilité : obligatoires sur chaque page)
const FOOTER_LINKS = [
  ...NAV_LINKS,
  { label: "Mentions légales", path: "/mentions-legales" },
  { label: "Déclaration d'accessibilité", path: "/accessibilite" },
  { label: "Plan du site", path: "/plan-du-site" },
];
</script>

<template>
  <footer class="w-full border-t border-[var(--color-accent)]/10 mt-10 py-10 px-6 sm:px-12">
    <div class="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6 text-sm">

      <!-- Identité -->
      <div class="text-center sm:text-left">
        <p class="font-semibold text-[var(--color-text)]">Adrien Neyron</p>
        <p class="text-xs text-[var(--color-muted)] mt-0.5">© {{ year }} · Front-End Dev × Accessibilité Numérique</p>
      </div>

      <!-- Liens rapides -->
      <nav aria-label="Navigation pied de page" class="flex flex-wrap justify-center gap-x-4 gap-y-0">
        <NuxtLink
          v-for="link in FOOTER_LINKS"
          :key="link.path"
          :to="link.path"
          class="inline-flex items-center min-h-11 px-1 text-xs text-[var(--color-muted)] hover:text-[var(--color-accent)] transition-colors"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>

      <!-- Stack -->
      <p class="text-xs text-[var(--color-muted)] text-center sm:text-right">
        Construit avec
        <span class="text-[var(--color-vue)] font-medium">Vue.js</span>,
        <span class="text-[var(--color-nuxt)] font-medium">Nuxt</span>
        &amp;
        <span class="text-[var(--color-accent)] font-medium">Three.js</span>
      </p>
    </div>
  </footer>
</template>
