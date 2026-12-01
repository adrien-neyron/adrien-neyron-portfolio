<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from "vue";
import { NAV_STEPS, NAV_SECONDARY, sceneHref } from "~/data/navigation";

/**
 * En-tête unique des pages, calqué sur celui de l'accueil : marque à gauche, puis « Étapes | Projets | Outils »
 * (mêmes libellés, même ordre), panneaux déroulants centrés sous l'en-tête. Le panneau « Étapes » liste les étapes
 * de data/navigation.ts (mêmes que l'accueil) et indique « vous êtes ici ». Pas de détail des projets ici : ils sont sur /projects.
 */
type Panel = "menu" | "tools" | null;
const route  = useRoute();
const panel  = ref<Panel>(null);
const menuBtn  = ref<HTMLButtonElement | null>(null);
const toolsBtn = ref<HTMLButtonElement | null>(null);
const menuEl   = ref<HTMLElement | null>(null);
const toolsEl  = ref<HTMLElement | null>(null);

function isActive(path: string) {
  if (path === "/") return route.path === "/";
  return route.path === path || route.path.startsWith(path + "/");
}
const stepActive = (links: { path: string }[]) => links.some((l) => isActive(l.path));
function ariaCurrent(path: string): "page" | "true" | undefined {
  if (!isActive(path)) return undefined;
  return route.path === path ? "page" : "true";
}
const projectsCurrent = computed(() => ariaCurrent("/projects"));

function toggle(p: Exclude<Panel, null>) { panel.value = panel.value === p ? null : p; }
function close(returnFocus = true) {
  const was = panel.value;
  panel.value = null;
  if (returnFocus && was) nextTick(() => (was === "menu" ? menuBtn : toolsBtn).value?.focus());
}
function onKey(e: KeyboardEvent) { if (e.key === "Escape" && panel.value) close(); }

// Ouvert : le focus entre dans le panneau ; Échap ou clic à côté le referme et rend le focus au bouton
watch(panel, async (p) => {
  if (!p) return;
  await nextTick();
  (p === "menu" ? menuEl : toolsEl).value?.querySelector<HTMLElement>("a, button")?.focus();
});
watch(() => route.path, () => { panel.value = null; closeMobile(false); });
onUnmounted(() => { panel.value = null; });

/* En-tête mobile (01/12/2026, < 768 px) : le mot « Cordée » à gauche, un bouton « Menu » à droite ; il ouvre un <dialog> natif (showModal : focus piégé,
   Échap le ferme nativement, arrière-plan inerte) qui regroupe Étapes, Projets et Réglages. À la fermeture, le focus revient au bouton. Au-delà de 768 px,
   l'en-tête habituel « Étapes | Projets | Outils » ; si l'écran s'élargit menu ouvert, le dialogue se ferme. */
const mobileBtn = ref<HTMLButtonElement | null>(null);
const mobileDlg = ref<HTMLDialogElement | null>(null);
const mobileOpen = ref(false);
let wide: MediaQueryList | null = null;
function openMobile() { panel.value = null; mobileDlg.value?.showModal(); mobileOpen.value = true; }
function closeMobile(returnFocus = true) { if (!mobileDlg.value?.open) return; mobileReturn = returnFocus; mobileDlg.value.close(); }
let mobileReturn = true;
function onMobileClosed() { mobileOpen.value = false; if (mobileReturn) nextTick(() => mobileBtn.value?.focus()); mobileReturn = true; }
function onDlgClick(e: MouseEvent) {   // clic sur le fond (hors du contenu) : ferme ; clic sur un lien : ferme aussi (même vers la page courante, où la route ne change pas)
  if (e.target === mobileDlg.value) closeMobile();
  else if ((e.target as HTMLElement).closest?.("a")) closeMobile(false);
}
const onWide = (e: MediaQueryListEvent) => { if (e.matches) closeMobile(false); };
onMounted(() => { wide = window.matchMedia("(min-width: 768px)"); wide.addEventListener("change", onWide); });
onUnmounted(() => { wide?.removeEventListener("change", onWide); });
</script>

<template>
  <!-- Gestionnaire audio invisible -->
  <BackgroundMusic />

  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- Échap ferme le panneau ; tout ce qui est interactif dedans est un lien ou un bouton natif -->
  <header role="banner" class="nav-header" @keydown="onKey">
    <div class="nav-inner">
      <NuxtLink to="/" class="brand" aria-label="Cordée, retour à l'accueil">
        <svg class="logo" aria-hidden="true" focusable="false" viewBox="0 0 40 56">
          <g transform="rotate(20 20 28)" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 5C29 5 33 12 31 20L27.5 44C26.6 50 22.6 52.6 18.2 52.6C11.4 52.6 7 48.4 8 42L13 14C14 8.4 16.2 5 20 5Z" stroke="var(--color-accent)" stroke-width="4.6" />
            <path d="M20 5C29 5 33 12 31 20L27.5 44C26.6 50 22.6 52.6 18.2 52.6C11.4 52.6 7 48.4 8 42L13 14C14 8.4 16.2 5 20 5Z" stroke="var(--color-bg)" stroke-opacity=".55" stroke-width="4.6" stroke-dasharray="1 2.1" />
            <path d="M30.6 22L27.4 43" stroke="var(--color-accent)" stroke-width="3.2" />
            <rect x="25" y="27.5" width="7.2" height="10.5" rx="2" transform="rotate(8 28.6 32.8)" fill="var(--color-bg)" stroke="var(--color-accent)" stroke-width="1.6" />
          </g>
        </svg>
        <span class="bn">Cordée</span>
      </NuxtLink>

      <div class="topnav">
        <button ref="menuBtn" type="button" class="top-btn" :aria-expanded="panel === 'menu'" aria-controls="site-menu" @click="toggle('menu')">Étapes</button>
        <span class="sep" aria-hidden="true" />
        <NuxtLink to="/projects" class="top-btn" :aria-current="projectsCurrent">Projets</NuxtLink>
        <span class="sep" aria-hidden="true" />
        <button ref="toolsBtn" type="button" class="top-btn" :aria-expanded="panel === 'tools'" aria-controls="site-tools" @click="toggle('tools')">Outils</button>
      </div>
      <span class="spacer" aria-hidden="true" />
      <button ref="mobileBtn" type="button" class="menu-btn" aria-haspopup="dialog" :aria-expanded="mobileOpen" aria-controls="site-mobile" @click="openMobile">
        <span class="burger" aria-hidden="true"><i /><i /><i /></span>Menu
      </button>
    </div>
  </header>

  <Teleport to="body">
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions, vuejs-accessibility/click-events-have-key-events -- clic sur le fond du dialogue ; au clavier, Échap (natif) et le bouton Fermer -->
    <dialog id="site-mobile" ref="mobileDlg" class="mdlg" aria-labelledby="site-mobile-t" @close="onMobileClosed" @click="onDlgClick">
      <div class="mdlg-in">
        <div class="mdlg-head">
          <p id="site-mobile-t" class="mdlg-brand">Cordée</p>
          <button type="button" class="panel-close" @click="closeMobile()">Fermer<span class="sr-only"> le menu</span></button>
        </div>
        <nav aria-label="Plan du site">
          <p class="mdlg-h">Étapes</p>
          <ol class="steps">
            <li v-for="(step, i) in NAV_STEPS" :key="'m' + step.metaphor" :class="['step', { 'is-active': stepActive(step.links) }]">
              <p class="step-h"><span class="step-n" aria-hidden="true">{{ String(i + 1).padStart(2, "0") }}</span>{{ step.metaphor }}</p>
              <ul class="step-links">
                <li><NuxtLink :to="sceneHref(step)" :aria-current="stepActive(step.links) ? 'true' : undefined" :class="['lnk', { 'is-active': stepActive(step.links) }]">{{ step.label }}</NuxtLink></li>
              </ul>
            </li>
          </ol>
          <p class="sec-h" aria-hidden="true">Hors parcours</p>
          <ul class="sec-list">
            <li :class="['step', 'step-sec', { 'is-active': stepActive(NAV_SECONDARY.links) }]">
              <NuxtLink :to="NAV_SECONDARY.links[0].path" :aria-current="stepActive(NAV_SECONDARY.links) ? 'page' : undefined" :class="['lnk', 'lnk-sec', { 'is-active': stepActive(NAV_SECONDARY.links) }]">
                <span class="step-n" aria-hidden="true">06</span><span class="sec-m">{{ NAV_SECONDARY.metaphor }}</span><span class="sec-l">{{ NAV_SECONDARY.label }}</span>
              </NuxtLink>
            </li>
          </ul>
          <p class="mdlg-h">Projets</p>
          <ul class="sec-list"><li><NuxtLink to="/projects" :aria-current="projectsCurrent" :class="['lnk', { 'is-active': !!projectsCurrent }]">Tous les projets</NuxtLink></li></ul>
        </nav>
        <section aria-labelledby="site-mobile-r">
          <p id="site-mobile-r" class="mdlg-h">Réglages</p>
          <NavigationToolsList />
        </section>
      </div>
    </dialog>

    <div v-if="panel" class="nav-backdrop" aria-hidden="true" @click="close(false)" />

    <Transition name="drop">
      <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- idem : Échap ferme le panneau -->
      <nav v-if="panel === 'menu'" id="site-menu" ref="menuEl" aria-label="Plan du site" class="panel" @keydown="onKey">
        <div class="panel-head">
          <span class="panel-eyebrow">Parcours</span>
          <button type="button" class="panel-close" @click="close()">Fermer<span class="sr-only"> les étapes</span></button>
        </div>
        <ol class="steps">
          <li v-for="(step, i) in NAV_STEPS" :key="step.metaphor" :class="['step', { 'is-active': stepActive(step.links) }]">
            <p class="step-h"><span class="step-n" aria-hidden="true">{{ String(i + 1).padStart(2, "0") }}</span>{{ step.metaphor }}</p>
            <ul class="step-links">
              <li>
                <NuxtLink :to="sceneHref(step)" :aria-current="stepActive(step.links) ? 'true' : undefined" :class="['lnk', { 'is-active': stepActive(step.links) }]">{{ step.label }}</NuxtLink>
              </li>
            </ul>
          </li>
        </ol>
        <!-- 06 · Le carnet : entrée secondaire, hors du parcours en cinq étapes (découpage du 19/11/2026) -->
        <p class="sec-h" aria-hidden="true">Hors parcours</p>
        <ul class="sec-list">
          <li :class="['step', 'step-sec', { 'is-active': stepActive(NAV_SECONDARY.links) }]">
            <NuxtLink :to="NAV_SECONDARY.links[0].path" :aria-current="stepActive(NAV_SECONDARY.links) ? 'page' : undefined" :class="['lnk', 'lnk-sec', { 'is-active': stepActive(NAV_SECONDARY.links) }]">
              <span class="step-n" aria-hidden="true">06</span><span class="sec-m">{{ NAV_SECONDARY.metaphor }}</span><span class="sec-l">{{ NAV_SECONDARY.label }}</span>
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </Transition>

    <Transition name="drop">
      <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- idem : Échap ferme le panneau -->
      <section v-if="panel === 'tools'" id="site-tools" ref="toolsEl" aria-label="Outils" class="panel" @keydown="onKey">
        <div class="panel-head">
          <span class="panel-eyebrow">Outils</span>
          <button type="button" class="panel-close" @click="close()">Fermer<span class="sr-only"> les outils</span></button>
        </div>
        <NavigationToolsList />
      </section>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* Couleurs : uniquement les rôles de main.css (jour / nuit symétriques) */
.nav-header {
  position: fixed; top: 0; left: 0; width: 100%; z-index: 50;
  background: color-mix(in srgb, var(--color-bg) 86%, transparent);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  border-bottom: 1px solid color-mix(in srgb, var(--color-accent) 18%, transparent);
}
.nav-header { padding-top: env(safe-area-inset-top); }   /* encoche (viewport-fit=cover, 01/12/2026) */
.nav-inner { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 8px; padding: 6px max(12px, env(safe-area-inset-right)) 6px max(12px, env(safe-area-inset-left)); min-height: 56px; }

.brand { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; min-width: 44px; justify-self: start; color: var(--color-accent); text-decoration: none; }
.brand .logo { width: 19px; height: 27px; flex: none; }
.brand .bn { display: inline; font-family: var(--font-mono); font-size: var(--fs-12); letter-spacing: 0.34em; text-transform: uppercase; color: var(--color-text); }   /* le mot « Cordée » toujours visible (01/12/2026 ; masqué sous 640 px avant) */
.brand:hover .bn { color: var(--color-accent); }

.topnav { display: flex; align-items: center; gap: 2px; }
.sep { width: 1px; height: 12px; background: color-mix(in srgb, var(--color-muted) 55%, transparent); }
.top-btn {
  position: relative; display: inline-flex; align-items: center; min-height: 44px; padding: 0 12px;
  font-family: var(--font-mono); font-size: var(--fs-12); letter-spacing: 0.3em; text-transform: uppercase; text-decoration: none;
  color: var(--color-text);
}
@media (min-width: 640px) { .top-btn { padding: 0 16px; letter-spacing: 0.34em; } }
.top-btn::after {
  content: ""; position: absolute; left: 12px; right: 12px; bottom: 8px; height: 1px; background: var(--color-accent);
  transform: scaleX(0); transition: transform var(--t-ui) var(--ease);
}
@media (min-width: 640px) { .top-btn::after { left: 16px; right: 16px; } }   /* le trait suit la marge du texte (après la règle de base, sinon elle l'écrase) */
.top-btn:hover, .top-btn[aria-expanded="true"], .top-btn[aria-current] { color: var(--color-accent); }
.top-btn:hover::after, .top-btn:focus-visible::after, .top-btn[aria-expanded="true"]::after, .top-btn[aria-current]::after { transform: scaleX(1); }   /* même soulignage pour Étapes, Projets, Outils ; aussi au focus clavier, comme sur l'accueil */

/* panneaux déroulants centrés sous l'en-tête, comme sur l'accueil */
.nav-backdrop { position: fixed; inset: 0; z-index: 55; }
.panel {
  position: fixed; left: 50%; top: 60px; transform: translateX(-50%); z-index: 56;
  width: min(332px, calc(100vw - 28px)); max-height: calc(100vh - 76px); overflow-y: auto; padding: 0 0 8px;
  background: var(--color-bg); color: var(--color-text);
  border: 1px solid color-mix(in srgb, var(--color-accent) 35%, transparent); border-radius: 18px;
  box-shadow: 0 18px 48px color-mix(in srgb, var(--color-text) 22%, transparent);
}
.drop-enter-active { transition: opacity var(--t-ui) var(--ease),transform var(--t-ui) var(--ease); }
.drop-leave-active { transition: opacity var(--t-ui) var(--ease),transform var(--t-ui) var(--ease); }
.drop-enter-from, .drop-leave-to { opacity: 0; transform: translate(-50%, -6px); }

.panel-head {
  display: flex; align-items: center; justify-content: space-between; padding: 8px 10px 8px 18px; margin-bottom: 6px;
  border-bottom: 1px solid color-mix(in srgb, var(--color-accent) 22%, transparent);
}
.panel-eyebrow { font-family: var(--font-mono); font-size: var(--fs-12); letter-spacing: 0.16em; text-transform: uppercase; color: var(--color-muted); }
.panel-close {
  min-height: 44px; padding: 0 12px; border-radius: 999px; font-family: var(--font-mono); font-size: var(--fs-12); letter-spacing: 0.1em; text-transform: uppercase;
  color: var(--color-text);
}
.panel-close:hover { color: var(--color-accent); }

.steps { list-style: none; margin: 0; padding: 0 8px; display: flex; flex-direction: column; gap: 2px; }
.step { padding: 6px 6px 4px; border-radius: 14px; }
.step.is-active { box-shadow: inset 3px 0 0 var(--color-accent); }
.step-h { display: flex; align-items: baseline; gap: 12px; margin: 0; padding: 0 6px; font-family: var(--font-mono); font-size: var(--fs-12); letter-spacing: 0.14em; text-transform: uppercase; color: var(--color-muted); }
.step.is-active .step-h { color: var(--color-accent); }
.step-n { color: var(--color-accent); letter-spacing: 0.06em; }
.step-links { list-style: none; margin: 0; padding: 0 0 0 34px; }
.lnk {
  display: flex; align-items: center; min-height: 44px; padding: 0 8px; border-radius: 10px; text-decoration: none;
  font-family: var(--font-mono); font-size: var(--fs-16); color: var(--color-text);
}
.lnk:hover { background: color-mix(in srgb, var(--color-accent) 10%, transparent); }
/* 06 · Le carnet : entrée secondaire, séparée du parcours par un filet et un intitulé discret */
.sec-h { margin: 10px 16px 2px; padding-top: 10px; border-top: 1px solid color-mix(in srgb, var(--color-muted) 30%, transparent); font-family: var(--font-mono); font-size: var(--fs-12); letter-spacing: 0.16em; text-transform: uppercase; color: var(--color-muted); }
.sec-list { list-style: none; margin: 0; padding: 0 8px 4px; }
.lnk-sec { display: grid; grid-template-columns: 34px 1fr; align-items: baseline; row-gap: 2px; }
.lnk-sec .step-n { grid-row: 1 / 3; font-family: var(--font-mono); font-size: var(--fs-12); }
.sec-m { font-family: var(--font-mono); font-size: var(--fs-12); letter-spacing: 0.1em; text-transform: uppercase; color: var(--color-text); }
.sec-l { grid-column: 2; font-size: var(--fs-12); color: var(--color-muted); }
.lnk.is-active { color: var(--color-accent); text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }

/* En-tête mobile (< 768 px) : marque + bouton « Menu » ; le menu est un <dialog> natif */
.menu-btn { display: none; align-items: center; gap: 10px; min-height: 44px; padding: 0 14px 0 10px; justify-self: end; border: 1px solid color-mix(in srgb, var(--color-accent) 45%, transparent); border-radius: 999px;
  font-family: var(--font-mono); font-size: var(--fs-12); letter-spacing: 0.2em; text-transform: uppercase; color: var(--color-text); }
.menu-btn:hover { color: var(--color-accent); border-color: var(--color-accent); }
.burger { display: inline-flex; flex-direction: column; gap: 3px; width: 16px; }
.burger i { display: block; height: 1.5px; border-radius: 1px; background: currentColor; }
@media (max-width: 767px) {
  .nav-inner { grid-template-columns: 1fr auto; }
  .topnav, .spacer { display: none; }
  .menu-btn { display: inline-flex; }
}
.mdlg { width: 100%; max-width: 100%; height: 100%; max-height: 100%; margin: 0; padding: 0; border: 0; background: var(--color-bg); color: var(--color-text); }
.mdlg::backdrop { background: color-mix(in srgb, var(--color-text) 35%, transparent); }
.mdlg-in { min-height: 100%; box-sizing: border-box; padding: env(safe-area-inset-top) max(8px, env(safe-area-inset-right)) calc(24px + env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left)); }
.mdlg-head { display: flex; align-items: center; justify-content: space-between; min-height: 56px; padding: 0 4px 0 12px; border-bottom: 1px solid color-mix(in srgb, var(--color-accent) 22%, transparent); }
.mdlg-brand { margin: 0; font-family: var(--font-mono); font-size: var(--fs-12); letter-spacing: 0.34em; text-transform: uppercase; color: var(--color-accent); }
.mdlg-h { margin: 18px 16px 6px; font-family: var(--font-mono); font-size: var(--fs-12); letter-spacing: 0.16em; text-transform: uppercase; color: var(--color-muted); }
.mdlg[open] { animation: mdlgIn var(--t-ui) var(--ease); }
@keyframes mdlgIn { from { opacity: 0; transform: translateY(-8px); } }
@media (prefers-reduced-motion: reduce) {
  .drop-enter-active, .drop-leave-active, .top-btn::after { transition: none; }
  .mdlg[open] { animation: none; }
}
</style>
