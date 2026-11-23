<script setup lang="ts">
import { ref } from "vue";
import type { Profile } from "~/stores/profile";
import { LOOP_TEXT_DEFAULTS } from "~/data/loopTexts";
import { SERVICES_DEFAULT, SERVICES_TITLE_DEFAULT, SERVICES_NOTE_DEFAULT, cleanServices } from "~/data/loopServices";

const props = defineProps<{ initial: Profile; loading?: boolean; readonly?: boolean }>();
const emit  = defineEmits<{ submit: [payload: Profile] }>();

// Textes de l'accueil jamais saisis : le champ montre celui qui est en ligne, prêt à être modifié
const loopTexts = Object.fromEntries(
  Object.entries(LOOP_TEXT_DEFAULTS).map(([key, text]) => [key, props.initial[key as keyof typeof LOOP_TEXT_DEFAULTS]?.trim() || text]),
);

const form = ref<Profile>({
  ...props.initial,
  ...loopTexts,
  location: { ...props.initial.location },
  profiles: [...props.initial.profiles],
  trailStats: (props.initial.trailStats ?? []).map((s) => ({ ...s })),
  loopServicesTitle: props.initial.loopServicesTitle?.trim() || SERVICES_TITLE_DEFAULT,
  loopServicesNote: props.initial.loopServicesNote?.trim() || SERVICES_NOTE_DEFAULT,
});

// Domaines d'intervention (étape 02) : jamais saisis → les quatre textes en ligne, prêts à être modifiés ; technologies éditées en une ligne « A · B · C »
const savedServices = cleanServices(props.initial.loopServices);
const servicesInput = ref((savedServices.length ? savedServices : SERVICES_DEFAULT).map((s) => ({ title: s.title, lead: s.lead ?? "", text: s.text, tags: s.tags.join(" · "), priority: !!s.priority, items: (s.items ?? []).join("\n"), examples: s.examples ?? "" })));
while (servicesInput.value.length < 4) servicesInput.value.push({ title: "", lead: "", text: "", tags: "", priority: false, items: "", examples: "" });

// Paragraphes "about" et liens sociaux édités comme du texte multi-lignes
const aboutInput = ref(form.value.about.join("\n\n"));

function addSocial() {
  form.value.profiles.push({ network: "", username: "", url: "", icon: "" });
}
function removeSocial(index: number) {
  form.value.profiles.splice(index, 1);
}

// Bandeau de chiffres de /projects : un chiffre sans valeur n'est pas enregistré (rien d'inventé à l'affichage)
function addStat() {
  form.value.trailStats = [...(form.value.trailStats ?? []), { value: "", label: "" }];
}
function removeStat(index: number) {
  form.value.trailStats?.splice(index, 1);
}

function onSubmit() {
  if (props.readonly) return;
  form.value.trailStats = (form.value.trailStats ?? [])
    .map((s) => ({ value: s.value.trim(), label: s.label.trim() }))
    .filter((s) => s.value);
  form.value.loopServices = cleanServices(servicesInput.value.map((s) => ({ title: s.title, lead: s.lead, text: s.text, tags: s.tags.split(/[·,]/), priority: s.priority, items: s.items.split(/\n/), examples: s.examples })));
  form.value.about = aboutInput.value
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  emit("submit", { ...form.value });
}
</script>

<template>
  <form @submit.prevent="onSubmit">
    <!-- Lecture seule (visiteur) : fieldset désactivé = aucun champ ni bouton actionnable, valeurs lisibles -->
    <fieldset :disabled="readonly" class="admin-form-body space-y-6">

      <!-- Identité -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="admin-label">Nom *</label>
          <input v-model="form.name" required class="admin-input" />
        </div>
        <div>
          <label class="admin-label">Titre / label</label>
          <input v-model="form.label" class="admin-input" placeholder="Développeur Web Fullstack JS · Vue.js…" />
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="admin-label">Email *</label>
          <input v-model="form.email" type="email" required class="admin-input" />
        </div>
        <div>
          <label class="admin-label">Téléphone</label>
          <input v-model="form.phone" class="admin-input" />
        </div>
      </div>

      <!-- Accroche (Home) -->
      <div class="grid grid-cols-1 gap-4">
        <div>
          <label class="admin-label">Titre principal (accueil)</label>
          <input v-model="form.heroTitle" class="admin-input" placeholder="Développeur spécialisé sport & outdoor" />
        </div>
        <div>
          <label class="admin-label">Accroche principale (job1)</label>
          <input v-model="form.job1" class="admin-input" placeholder="Je livre des applications qui tiennent en production." />
        </div>
        <div>
          <label class="admin-label">Accroche secondaire (job2)</label>
          <textarea v-model="form.job2" rows="2" class="admin-input resize-none" />
        </div>
        <div>
          <label class="admin-label">Sous-titre du header</label>
          <input v-model="form.headerSubtitle" class="admin-input" placeholder="Fullstack JS · Vue.js / Node.js · AI & Automation" />
        </div>
        <div>
          <label class="admin-label">Description courte</label>
          <textarea v-model="form.description" rows="2" class="admin-input resize-none" />
        </div>
        <div>
          <label class="admin-label">Résumé (localisation / dispo)</label>
          <input v-model="form.summary" class="admin-input" placeholder="CDI & Freelance · Haute-Savoie · Lyon · Remote" />
        </div>
      </div>

      <!-- About -->
      <div>
        <label class="admin-label">Paragraphes "À propos" <span class="text-xs text-(--color-muted)">(un paragraphe par bloc, séparés par une ligne vide)</span></label>
        <textarea v-model="aboutInput" rows="8" class="admin-input resize-y" />
      </div>

      <!-- Images / CV -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="admin-label">Photo de profil</label>
          <AdminFileUpload v-model="form.pictureUrl" accept="image/*" label="Changer la photo" />
        </div>
        <div>
          <label class="admin-label">CV (PDF)</label>
          <AdminFileUpload v-model="form.cvUrl" accept="application/pdf" label="Changer le CV" />
        </div>
      </div>

      <!-- Accueil « L'ascension » : textes du premier écran, de « S'équiper » et de la fiche Le Randonneur -->
      <fieldset class="space-y-4 border-t pt-6" style="border-color: color-mix(in srgb, var(--color-accent) 15%, transparent);">
        <legend class="admin-label">Accueil « L'ascension » <span class="normal-case font-normal">(un champ vidé reprend le texte par défaut)</span></legend>
        <div>
          <label for="pr-loop-eyebrow" class="admin-label">Surtitre de l'accueil <span class="normal-case font-normal">— au-dessus du titre (ex. « Adrien Neyron »)</span></label>
          <input id="pr-loop-eyebrow" v-model="form.loopEyebrow" type="text" maxlength="80" class="admin-input" />
        </div>
        <div>
          <label for="pr-loop-title" class="admin-label">Titre de l'accueil</label>
          <input id="pr-loop-title" v-model="form.loopTitle" type="text" maxlength="120" class="admin-input" />
        </div>
        <div>
          <label for="pr-loop-lede" class="admin-label">Sous-texte de l'accueil</label>
          <textarea id="pr-loop-lede" v-model="form.loopLede" rows="3" maxlength="260" class="admin-input resize-none" />
        </div>
        <fieldset class="space-y-4 border border-[var(--line,#ccc)] rounded p-4">
          <legend class="admin-label px-1">Cadran de la montre</legend>
          <p class="text-xs text-[var(--color-muted)]">Depuis le 17/11/2026, le cadran n'affiche plus de nom : en haut, l'azimut en direct (ex. « 342° NNO ») ; en bas, en arc, la signature « CALIBRE AN-01 · RGAA 4.1 · WCAG 2.1 AA ». Ces textes sont fixes (pas de champ ici). Le nom saisi auparavant reste en base, il n'est plus affiché. Le métier, les valeurs et l'expérience sont dans le texte de la page et au survol du cadran.</p>
        </fieldset>
        <fieldset class="space-y-4 border border-[var(--line,#ccc)] rounded p-4">
          <legend class="admin-label px-1">Étape 02 « L'atelier » : Mes instruments (second temps de l'étape)</legend>
          <div>
            <label for="pr-tools-eyebrow" class="admin-label">Surtitre</label>
            <input id="pr-tools-eyebrow" v-model="form.loopToolsEyebrow" type="text" maxlength="60" class="admin-input" />
          </div>
          <div>
            <label for="pr-tools-title" class="admin-label">Titre</label>
            <input id="pr-tools-title" v-model="form.loopToolsTitle" type="text" maxlength="80" class="admin-input" />
          </div>
          <div>
            <label for="pr-tools-lede" class="admin-label">Paragraphe</label>
            <textarea id="pr-tools-lede" v-model="form.loopToolsLede" rows="4" maxlength="320" class="admin-input resize-none" />
          </div>
        </fieldset>
        <fieldset class="space-y-4 border border-[var(--line,#ccc)] rounded p-4">
          <legend class="admin-label px-1">Étape 02 « L'atelier » : offres de service (quatre au plus)</legend>
          <p class="text-xs text-[var(--color-muted)]">Présentés comme des capacités : rien n'affirme qu'une offre a déjà été réalisée pour un client. Une offre sans titre n'est pas affichée ; quatre au plus. Aucun tarif. La carte montre la phrase-titre et la description ; prestations, exemples et technologies s'ouvrent dans « Voir les prestations ».</p>
          <div>
            <label for="pr-svc-title" class="admin-label">Titre</label>
            <input id="pr-svc-title" v-model="form.loopServicesTitle" type="text" maxlength="70" class="admin-input" />
          </div>
          <div>
            <label for="pr-svc-note" class="admin-label">Phrase sous le titre</label>
            <input id="pr-svc-note" v-model="form.loopServicesNote" type="text" maxlength="140" class="admin-input" />
          </div>
          <div v-for="(svc, i) in servicesInput" :key="i" class="space-y-2 border-t border-[var(--line,#ccc)] pt-3">
            <p class="admin-label">Offre {{ String(i + 1).padStart(2, "0") }}</p>
            <div>
              <label :for="`pr-svc-${i}-t`" class="admin-label">Titre</label>
              <input :id="`pr-svc-${i}-t`" v-model="svc.title" type="text" maxlength="50" class="admin-input" />
            </div>
            <div class="flex items-center gap-2">
              <input :id="`pr-svc-${i}-p`" v-model="svc.priority" type="checkbox" class="h-5 w-5" />
              <label :for="`pr-svc-${i}-p`" class="admin-label !mb-0">Offre prioritaire (badge sur la carte)</label>
            </div>
            <div>
              <label :for="`pr-svc-${i}-h`" class="admin-label">Phrase-titre (ex. « Concevoir des outils utiles. »)</label>
              <input :id="`pr-svc-${i}-h`" v-model="svc.lead" type="text" maxlength="60" class="admin-input" />
            </div>
            <div>
              <label :for="`pr-svc-${i}-d`" class="admin-label">Description</label>
              <textarea :id="`pr-svc-${i}-d`" v-model="svc.text" rows="2" maxlength="160" class="admin-input resize-none" />
            </div>
            <div>
              <label :for="`pr-svc-${i}-l`" class="admin-label">Prestations (une par ligne, 6 au plus)</label>
              <textarea :id="`pr-svc-${i}-l`" v-model="svc.items" rows="4" maxlength="400" class="admin-input" />
            </div>
            <div>
              <label :for="`pr-svc-${i}-e`" class="admin-label">Exemples ou références (ligne libre, ex. « Exemples : C+Paie, StockPulse. »)</label>
              <input :id="`pr-svc-${i}-e`" v-model="svc.examples" type="text" maxlength="120" class="admin-input" />
            </div>
            <div>
              <label :for="`pr-svc-${i}-k`" class="admin-label">Technologies (séparées par « · » ou des virgules, 6 au plus ; dans « Voir les prestations »)</label>
              <input :id="`pr-svc-${i}-k`" v-model="svc.tags" type="text" maxlength="90" class="admin-input" />
            </div>
          </div>
        </fieldset>
        <fieldset class="space-y-4 border border-[var(--line,#ccc)] rounded p-4">
          <legend class="admin-label px-1">Étape 03 « Les réalisations » (carte des étapes)</legend>
          <div>
            <label for="pr-map-eyebrow" class="admin-label">Surtitre</label>
            <input id="pr-map-eyebrow" v-model="form.loopMapEyebrow" type="text" maxlength="60" class="admin-input" />
          </div>
          <div>
            <label for="pr-map-title" class="admin-label">Titre</label>
            <input id="pr-map-title" v-model="form.loopMapTitle" type="text" maxlength="80" class="admin-input" />
          </div>
        </fieldset>
        <div>
          <label for="pr-loop-lead" class="admin-label">Accroche de la fiche « Le Randonneur »</label>
          <textarea id="pr-loop-lead" v-model="form.loopLead" rows="2" class="admin-input resize-none" />
        </div>
        <div>
          <label for="pr-loop-facts" class="admin-label">Ligne de faits (fiche « Le Randonneur »)</label>
          <textarea id="pr-loop-facts" v-model="form.loopFacts" rows="2" class="admin-input resize-none" />
        </div>
        <div>
          <label for="pr-booking" class="admin-label">Lien de prise de rendez-vous (Bivouac) <span class="normal-case font-normal">— le bouton n'apparaît que s'il est rempli</span></label>
          <input id="pr-booking" v-model="form.bookingUrl" type="url" class="admin-input" placeholder="https://cal.com/…" />
        </div>
      </fieldset>

      <!-- URL du site + mots-clés -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="admin-label">URL publique du site</label>
          <input v-model="form.url" class="admin-input" placeholder="https://adrien-neyron-portfolio.vercel.app/" />
        </div>
        <div>
          <label class="admin-label">Mots-clés SEO</label>
          <input v-model="form.keywords" class="admin-input" />
        </div>
      </div>

      <!-- Localisation -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="admin-label">Ville</label>
          <input v-model="form.location.city" class="admin-input" />
        </div>
        <div>
          <label class="admin-label">Région</label>
          <input v-model="form.location.region" class="admin-input" />
        </div>
        <div>
          <label class="admin-label">Code postal</label>
          <input v-model="form.location.postalCode" class="admin-input" />
        </div>
      </div>

      <!-- Bandeau de chiffres (/projects) -->
      <fieldset class="space-y-2 border-t pt-6" style="border-color: color-mix(in srgb, var(--color-accent) 15%, transparent);">
        <legend class="admin-label">Bandeau de chiffres <span class="normal-case font-normal">(sous le titre de /projects ; un chiffre vide n'est pas affiché)</span></legend>
        <div v-for="(stat, i) in form.trailStats" :key="i" class="grid grid-cols-1 md:grid-cols-[10rem_1fr_auto] gap-2 items-center">
          <label :for="`stat-value-${i}`" class="sr-only">Chiffre {{ i + 1 }}</label>
          <input :id="`stat-value-${i}`" v-model="stat.value" class="admin-input" placeholder="−50 %" />
          <label :for="`stat-label-${i}`" class="sr-only">Libellé du chiffre {{ i + 1 }}</label>
          <input :id="`stat-label-${i}`" v-model="stat.label" class="admin-input" placeholder="de temps de traitement" />
          <button type="button" class="admin-remove" :aria-label="`Retirer le chiffre ${i + 1}`" @click="removeStat(i)">✕</button>
        </div>
        <button type="button" class="admin-add" @click="addStat">+ Ajouter un chiffre</button>
      </fieldset>

      <!-- Réseaux sociaux -->
      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="admin-label mb-0">Liens sociaux</label>
          <button type="button" class="text-xs font-medium" style="color: var(--color-accent);" @click="addSocial">+ Ajouter</button>
        </div>
        <div v-for="(social, i) in form.profiles" :key="i" class="grid grid-cols-1 md:grid-cols-[1fr_1fr_2fr_auto] gap-2 mb-2 items-center">
          <input v-model="social.network" class="admin-input" placeholder="Réseau (LinkedIn…)" />
          <input v-model="social.username" class="admin-input" placeholder="Nom d'utilisateur" />
          <input v-model="social.url" class="admin-input" placeholder="https://…" />
          <button type="button" class="text-xs px-2 py-1" style="color: #e53e3e;" @click="removeSocial(i)">✕</button>
        </div>
      </div>

      <!-- Submit -->
      <div v-if="!readonly" class="flex justify-end pt-2">
        <button
          type="submit"
          :disabled="loading"
          class="px-6 py-2.5 rounded-lg bg-(--color-accent) text-white font-medium transition hover:opacity-90 disabled:opacity-50"
        >
          {{ loading ? "Enregistrement…" : "Enregistrer le profil" }}
        </button>
      </div>
    </fieldset>
  </form>
</template>

<style scoped>
.admin-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-muted);
  margin-bottom: 0.25rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.admin-input {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  border: 1px solid color-mix(in srgb, var(--color-accent) 25%, transparent);
  background: color-mix(in srgb, var(--color-surface) 60%, transparent);
  color: var(--color-text);
  font-size: 0.875rem;
  outline: none;
  transition: border-color 0.2s;
}
.admin-input:focus {
  border-color: var(--color-accent);
}
.admin-add,
.admin-remove {
  min-height: 44px;
  min-width: 44px;
  padding: 0 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-accent);
}
</style>
