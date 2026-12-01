<script setup lang="ts">
import "~/assets/css/main.css";
import { ref, watch } from "vue";
import { LogIn, LogOut, LayoutDashboard, PlusCircle, Home, UserCircle, Cpu, NotebookPen, Menu, X, Eye, Flag } from "lucide-vue-next";

const { isAdmin, isAuthenticated, login, logout } = useAdminSession();
const route     = useRoute();
const menuOpen  = ref(false);

// Referme le menu mobile à chaque navigation — même pattern que
// components/navigation/TrailNav.vue (menu hamburger du site public).
watch(() => route.path, () => { menuOpen.value = false; });
</script>

<template>
  <div class="min-h-screen flex flex-col md:flex-row" style="position: relative; z-index: 1; background-color: var(--color-bg); color: var(--color-text);">

    <!-- Barre mobile : titre + bouton menu (le sidebar reste toujours visible en desktop) -->
    <div
      class="md:hidden flex items-center justify-between px-4 py-3 border-b"
      style="border-color: color-mix(in srgb, var(--color-accent) 15%, transparent); background-color: var(--color-surface);"
    >
      <div>
        <p class="font-bold text-sm" style="color: var(--color-text);">Admin</p>
        <p class="text-xs font-mono mt-0.5" style="color: var(--color-muted);">Adrien Neyron</p>
      </div>
      <button
        class="admin-menu-toggle p-2 rounded-lg transition-colors"
        :aria-label="menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
        aria-controls="admin-sidebar-nav"
        :aria-expanded="menuOpen"
        @click="menuOpen = !menuOpen"
      >
        <X v-if="menuOpen" :size="20" aria-hidden="true" />
        <Menu v-else :size="20" aria-hidden="true" />
      </button>
    </div>

    <!-- Sidebar -->
    <aside
      id="admin-sidebar-nav"
      :class="[
        'w-full md:w-56 md:shrink-0 border-b md:border-b-0 md:border-r flex-col',
        menuOpen ? 'flex' : 'hidden md:flex',
      ]"
      style="border-color: color-mix(in srgb, var(--color-accent) 15%, transparent); background-color: var(--color-surface);"
    >
      <div class="hidden md:block px-5 py-5 border-b" style="border-color: color-mix(in srgb, var(--color-accent) 15%, transparent);">
        <p class="font-bold text-sm" style="color: var(--color-text);">Admin</p>
        <p class="text-xs font-mono mt-0.5" style="color: var(--color-muted);">Adrien Neyron</p>
      </div>

      <nav aria-label="Navigation admin" class="flex-1 px-3 py-4 space-y-1">
        <NuxtLink to="/admin" class="admin-nav-link" active-class="admin-nav-link--active">
          <LayoutDashboard :size="15" aria-hidden="true" />
          Projets
        </NuxtLink>
        <NuxtLink v-if="isAdmin" to="/admin/projects/new" class="admin-nav-link" active-class="admin-nav-link--active">
          <PlusCircle :size="15" aria-hidden="true" />
          Nouveau projet
        </NuxtLink>
        <NuxtLink to="/admin/stages" class="admin-nav-link" active-class="admin-nav-link--active">
          <Flag :size="15" aria-hidden="true" />
          Étapes
        </NuxtLink>
        <NuxtLink to="/admin/carnet" class="admin-nav-link" active-class="admin-nav-link--active">
          <NotebookPen :size="15" aria-hidden="true" />
          Carnet
        </NuxtLink>
        <NuxtLink to="/admin/profile" class="admin-nav-link" active-class="admin-nav-link--active">
          <UserCircle :size="15" aria-hidden="true" />
          Profil
        </NuxtLink>
        <NuxtLink to="/admin/ai-tools" class="admin-nav-link" active-class="admin-nav-link--active">
          <Cpu :size="15" aria-hidden="true" />
          Outils IA
        </NuxtLink>
      </nav>

      <div class="px-3 py-4 space-y-1 border-t" style="border-color: color-mix(in srgb, var(--color-accent) 15%, transparent);">
        <NuxtLink to="/" class="admin-nav-link">
          <Home :size="15" aria-hidden="true" />
          Voir le site
        </NuxtLink>
        <button v-if="isAuthenticated" class="admin-nav-link w-full text-left" @click="logout()">
          <LogOut :size="15" aria-hidden="true" />
          Déconnexion
        </button>
        <button v-else class="admin-nav-link w-full text-left" @click="login(route.fullPath)">
          <LogIn :size="15" aria-hidden="true" />
          Connexion admin
        </button>
      </div>
    </aside>

    <!-- Contenu -->
    <main class="flex-1 overflow-auto">
      <!-- Visiteur : tout se consulte, rien ne se modifie (le serveur refuse de toute façon). -->
      <!-- Bandeau démo (01/12/2026) : dit au client ce qu'il regarde et quoi tester. Ne citer que des critères RGAA réellement travaillés dans le code
           (étiquettes reliées, groupes légendés, messages annoncés, focus visible) ; jamais « conforme » : aucun audit certifié. -->
      <section v-if="!isAdmin" class="admin-readonly-note" aria-labelledby="demo-title">
        <Eye :size="16" aria-hidden="true" class="shrink-0 mt-0.5" />
        <div>
          <p><strong id="demo-title">Mode démo, lecture seule.</strong>
            Vous parcourez le back-office qui fait vivre ce site : tout se consulte, rien ne se modifie.</p>
          <p class="mt-1">
            À regarder : l'accessibilité des formulaires. Tout se parcourt au clavier (Tab, Maj+Tab, Entrée), avec un focus toujours visible ;
            chaque champ a une étiquette reliée, lue par les lecteurs d'écran. Critères RGAA travaillés ici : 11.1 et 11.2 (étiquettes des champs),
            11.5 et 11.6 (champs regroupés et légendés), 7.5 (messages d'envoi annoncés), 10.7 (focus visible).
          </p>
        </div>
      </section>
      <slot />
    </main>
  </div>
</template>

<style scoped>
.admin-nav-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.75rem;
  border-radius: 0.5rem;
  font-size: var(--fs-12);
  font-weight: 500;
  color: var(--color-text);
  transition: background var(--t-ui) var(--ease),color var(--t-ui) var(--ease);
}
.admin-nav-link:hover,
.admin-nav-link--active {
  background-color: color-mix(in srgb, var(--color-accent) 12%, transparent);
  color: var(--color-accent);
}

.admin-nav-link {
  min-height: 44px;
}

.admin-readonly-note {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  margin: 1rem 1rem 0;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  border: 1px solid var(--color-accent);
  background-color: var(--color-surface);
  color: var(--color-text);
  font-size: var(--fs-14);
}
@media (min-width: 640px) {
  .admin-readonly-note { margin: 2rem 2rem 0; }
}

.admin-menu-toggle:hover {
  background-color: color-mix(in srgb, var(--color-accent) 12%, transparent);
}
</style>
