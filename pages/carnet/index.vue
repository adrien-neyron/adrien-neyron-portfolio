<script setup lang="ts">
import { BookOpen, Filter, ChevronRight } from "lucide-vue-next";
import { useCarnetStore } from "~/stores/carnet";

usePageSeo({
  title: "Le carnet — Trail, Dev & Coulisses | Adrien Neyron",
  description: "Articles sur le trail, le développement front-end, l'accessibilité et les coulisses de ce portfolio.",
});

const { categoryClass, categoryIcon } = useCarnetCategory();

const store = useCarnetStore();
onMounted(() => store.fetchArticles());

const ALL_CATEGORIES = ["Tous", "Trail", "Dev", "Coulisses"] as const;
type CarnetFilter = (typeof ALL_CATEGORIES)[number];
// 07/12/2026 : seuls les filtres qui ont au moins un article sont proposés (avant : « Dev » et « Coulisses » menaient à une liste vide) ;
// aucun filtre tant qu'une seule catégorie existe
const categories = computed(() => {
  const used = ALL_CATEGORIES.filter((c) => c !== "Tous" && store.articles.some((a) => a.category === c));
  return used.length > 1 ? (["Tous", ...used] as CarnetFilter[]) : [];
});
const activeFilter = ref<CarnetFilter>("Tous");

const filtered = computed(() => {
  const list = store.articles;
  return activeFilter.value === "Tous"
    ? list
    : list.filter((a) => a.category === activeFilter.value);
});

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(value)
  );
}
</script>

<template>
  <div class="min-h-screen py-20 px-6 sm:px-12 lg:px-20">
    <div class="max-w-6xl mx-auto">
      <TrailBackToScene scene="randonneur" />

      <!-- Header -->
      <UiAnimatedSection>
        <div class="mb-12">
          <div class="flex items-center gap-2 mb-3">
            <BookOpen :size="16" class="text-[var(--color-accent)]" aria-hidden="true" />
            <span class="text-xs font-mono text-[var(--color-accent)] uppercase tracking-widest">Carnet de route</span>
          </div>
          <p class="font-mono text-xs uppercase tracking-[0.14em] text-(--color-accent) mb-3">Le carnet · Blog, notes de terrain et veille</p>
          <h1 class="text-3xl sm:text-5xl font-bold text-[var(--color-text)] mb-3">
            Le Carnet
          </h1>
          <p class="text-[var(--color-muted)] max-w-xl leading-relaxed text-sm sm:text-base">
            Sorties trail, coulisses techniques et notes de développement — le journal derrière les sentiers.
          </p>
        </div>
      </UiAnimatedSection>

      <!-- Filtres -->
      <UiAnimatedSection>
        <div v-if="categories.length" class="flex items-center gap-2 mb-8 flex-wrap" role="group" aria-label="Filtrer le carnet">
          <Filter :size="14" class="text-[var(--color-muted)] shrink-0" aria-hidden="true" />
          <button
            v-for="cat in categories"
            :key="cat"
            :class="[
              'inline-flex items-center min-h-11 px-4 py-1.5 rounded-full text-xs font-medium border transition-all duration-(--t-ui)',
              activeFilter === cat
                ? 'bg-[var(--color-accent)] text-[var(--color-bg)] border-[var(--color-accent)]'
                : 'bg-transparent text-[var(--color-muted)] border-[var(--color-accent)]/20 hover:border-[var(--color-accent)]/50 hover:text-[var(--color-accent)]',
            ]"
            @click="activeFilter = cat"
          >
            {{ cat }}
          </button>
        </div>
      </UiAnimatedSection>

      <!-- Loading -->
      <div v-if="store.loading" class="text-center py-20 text-[var(--color-muted)]">
        Chargement du carnet…
      </div>

      <!-- Grille d'articles -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <UiAnimatedSection
          v-for="article in filtered"
          :key="article.slug"
        >
          <NuxtLink :to="`/carnet/${article.slug}`" class="block h-full">
            <article class="trail-card group flex flex-col overflow-hidden h-full">
              <div v-if="article.cover" class="relative w-full overflow-hidden bg-[var(--color-surface)]">
                <NuxtImg
                  :src="article.cover"
                  :alt="article.title"
                  width="800"
                  height="450"
                  class="w-full h-40 object-cover transition-transform duration-(--t-ui) group-hover:scale-105"
                />
              </div>

              <div class="p-5 flex flex-col gap-3 flex-1">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    :class="['inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full', categoryClass(article.category)]"
                  >
                    <component :is="categoryIcon(article.category)" :size="11" aria-hidden="true" />
                    {{ article.category }}
                  </span>
                  <time :datetime="article.date" class="text-xs text-[var(--color-muted)] font-mono">
                    {{ formatDate(article.date) }}
                  </time>
                </div>

                <h2 class="font-bold text-[var(--color-text)] text-base leading-snug">{{ article.title }}</h2>
                <p class="text-sm text-[var(--color-text)]/70 leading-relaxed line-clamp-3">{{ article.excerpt }}</p>

                <span class="flex items-center gap-1.5 text-xs font-medium text-[var(--color-accent)] mt-auto pt-2 border-t border-[var(--color-accent)]/10 group/link">
                  Lire l'article
                  <ChevronRight :size="13" aria-hidden="true" class="group-hover/link:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </article>
          </NuxtLink>
        </UiAnimatedSection>
      </div>

      <!-- Empty state -->
      <div v-if="!store.loading && filtered.length === 0" class="text-center py-20 text-[var(--color-muted)]">
        <p class="text-4xl mb-4">📓</p>
        <p class="text-sm">Aucun article dans cette catégorie pour l'instant.</p>
      </div>
    </div>
  </div>
</template>
