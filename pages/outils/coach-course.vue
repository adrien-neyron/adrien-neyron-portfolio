<script setup lang="ts">
import { Accessibility, Footprints } from "lucide-vue-next";
import { DISTANCES, ECHEANCES, EVENEMENTS, SEANCES, VOLUMES, construire, duree, type Evenement, type Reponses, type Resultat } from "~/utils/coach";

usePageSeo({
  title: "Coach de course adaptatif | Adrien Neyron",
  description: "Démonstrateur d'agent IA : un plan de course qui s'adapte à votre semaine. Les règles décident, l'IA explique. Conçu au clavier et au lecteur d'écran.",
});

const reponses = reactive<Reponses>({ majeur: true, urgence: false, douleur: false, distance: "10k", semaines: 12, seances: 3, minutes: 120 });
const evenement = ref<Evenement>("aucun");
const soumis = ref<Reponses | null>(null);
const resultat = computed<Resultat | null>(() => (soumis.value ? construire(soumis.value, evenement.value) : null));
const plafond = computed(() => (resultat.value?.type === "plan" ? Math.max(...resultat.value.jours.map((j) => j.minutes)) : 1));

const titreResultat = ref<HTMLElement | null>(null);
const annonce = ref("");
const mot = ref("");
const erreurMot = ref("");
const attente = ref(false);
let version = 0;

function oublierMot() { version++; mot.value = ""; erreurMot.value = ""; attente.value = false; }

async function proposer() {
  oublierMot();
  evenement.value = "aucun";
  soumis.value = { ...reponses };
  await nextTick();
  titreResultat.value?.focus();
}

watch(evenement, () => {
  oublierMot();
  const r = resultat.value;
  annonce.value = r?.type === "plan" ? `Semaine mise à jour : ${duree(r.total)} de course.` : "";
});

// Une réponse modifiée périme le plan affiché : un ancien plan ne doit pas survivre à une douleur cochée.
watch(reponses, () => { soumis.value = null; oublierMot(); });

async function demanderMot() {
  if (attente.value) return;
  const v = ++version;
  attente.value = true; erreurMot.value = ""; mot.value = "";
  try {
    const r = await $fetch<{ texte: string }>("/api/coach/mot", { method: "POST", body: { reponses: soumis.value, evenement: evenement.value } });
    if (v === version) mot.value = r.texte;
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode;
    if (v === version) erreurMot.value = code === 429 ? "Limite d'essais atteinte. Réessayez dans quelques minutes."
      : code === 503 ? "Le coach IA n'est pas activé sur ce site. Le plan ci-dessus vient des règles."
      : "Le coach IA ne répond pas. Le plan ci-dessus reste valable.";
  } finally {
    if (v === version) attente.value = false;
  }
}
</script>

<template>
  <div class="coach min-h-screen py-20 px-6 sm:px-12 lg:px-20">
    <div class="max-w-6xl mx-auto">
      <header class="mb-12 max-w-2xl">
        <h1 class="text-3xl sm:text-5xl mb-4">Un plan qui suit votre semaine</h1>
        <p class="text-[var(--color-muted)] leading-relaxed">
          J'ai été éducateur sportif avant d'être développeur. Ce démonstrateur réunit les deux :
          <strong class="text-[var(--color-text)]">les règles décident, l'IA explique</strong>.
        </p>
      </header>

      <div class="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start">
        <form class="panneau p-6 sm:p-7 flex flex-col gap-6" @submit.prevent="proposer">
          <h2 class="text-2xl">Votre point de départ</h2>

          <fieldset>
            <legend>Objectif</legend>
            <div class="choix">
              <label v-for="d in DISTANCES" :key="d.value"><input v-model="reponses.distance" type="radio" name="distance" :value="d.value"><span>{{ d.label }}</span></label>
            </div>
          </fieldset>
          <fieldset>
            <legend>Échéance, en semaines</legend>
            <div class="choix">
              <label v-for="s in ECHEANCES" :key="s"><input v-model="reponses.semaines" type="radio" name="semaines" :value="s"><span>{{ s }}</span></label>
            </div>
          </fieldset>
          <fieldset>
            <legend>Séances possibles par semaine</legend>
            <div class="choix">
              <label v-for="s in SEANCES" :key="s"><input v-model="reponses.seances" type="radio" name="seances" :value="s"><span>{{ s }}</span></label>
            </div>
          </fieldset>
          <fieldset>
            <legend>Course par semaine aujourd'hui</legend>
            <div class="choix">
              <label v-for="v in VOLUMES" :key="v.value"><input v-model="reponses.minutes" type="radio" name="minutes" :value="v.value"><span>{{ v.label }}</span></label>
            </div>
          </fieldset>
          <fieldset>
            <legend>Avant de partir</legend>
            <label class="case"><input v-model="reponses.majeur" type="checkbox"><span>J'ai 18 ans ou plus</span></label>
            <label class="case"><input v-model="reponses.douleur" type="checkbox"><span>J'ai une douleur en ce moment</span></label>
            <label class="case"><input v-model="reponses.urgence" type="checkbox"><span>J'ai eu une douleur à la poitrine, un malaise ou un essoufflement anormal</span></label>
          </fieldset>

          <button type="submit" class="button-accent rounded-full px-6 font-semibold">Voir ma semaine</button>
          <p class="text-xs text-[var(--color-muted)]">Démonstrateur, pas un avis médical. Aucune réponse n'est enregistrée par ce site.</p>
        </form>

        <section aria-labelledby="titre-resultat" class="panneau p-6 sm:p-7">
          <h2 id="titre-resultat" ref="titreResultat" tabindex="-1" class="text-2xl mb-4">
            {{ resultat?.type === "arret" ? resultat.titre : "Votre semaine" }}
          </h2>
          <p class="sr-only" role="status">{{ annonce }}</p>

          <div v-if="!resultat" class="text-[var(--color-muted)]">
            <Footprints :size="28" aria-hidden="true" class="mb-3" />
            <p>Répondez à gauche ou au-dessus, puis choisissez « Voir ma semaine ».</p>
          </div>

          <p v-else-if="resultat.type === 'arret'" class="alerte">{{ resultat.message }}</p>

          <template v-else>
            <p v-if="resultat.jalon" class="jalon">{{ resultat.jalon }} La semaine ci-dessous vaut pour les deux.</p>

            <fieldset class="mb-6">
              <legend>Comment se passe la semaine ?</legend>
              <div class="choix">
                <label v-for="e in EVENEMENTS" :key="e.value"><input v-model="evenement" type="radio" name="evenement" :value="e.value"><span>{{ e.label }}</span></label>
              </div>
            </fieldset>

            <!-- Profil de la semaine : décoratif, la liste qui suit porte toute l'information. -->
            <div class="profil" aria-hidden="true">
              <div v-for="j in resultat.jours" :key="j.jour" class="colonne">
                <div class="barre" :class="j.intensite" :style="{ height: `${(j.minutes / plafond) * 100}%` }" />
                <span>{{ j.jour.slice(0, 3) }}</span>
              </div>
            </div>

            <p class="font-semibold mt-5">{{ duree(resultat.total) }} de course cette semaine</p>
            <ol class="jours">
              <li v-for="j in resultat.jours" :key="j.jour">
                <span class="nom">{{ j.jour }}</span>
                <span>
                  <strong>{{ j.titre }}</strong><template v-if="j.minutes">, {{ duree(j.minutes) }}</template>
                  <span v-if="j.detail" class="block text-sm text-[var(--color-muted)]">{{ j.detail }}</span>
                </span>
              </li>
            </ol>

            <h3 class="text-lg mt-6">Pourquoi cette semaine</h3>
            <ul class="list-disc pl-5 text-[var(--color-muted)]">
              <li v-for="t in resultat.explications" :key="t">{{ t }}</li>
            </ul>

            <div class="mt-6">
              <button type="button" class="button-empty rounded-full px-5 font-semibold" :aria-disabled="attente" @click="demanderMot">
                {{ attente ? "Le coach rédige…" : "Demander le mot du coach IA" }}
              </button>
              <p class="text-xs text-[var(--color-muted)]">En le demandant, vos choix d'entraînement sont transmis à Claude, un modèle d'IA d'Anthropic.</p>
              <div role="status">
                <blockquote v-if="mot" class="mot"><p>{{ mot }}</p><footer class="text-xs text-[var(--color-muted)]">Texte rédigé par une IA</footer></blockquote>
                <p v-if="erreurMot" class="text-[var(--color-danger)]">{{ erreurMot }}</p>
              </div>
            </div>
          </template>
        </section>
      </div>

      <section class="panneau mt-8 p-6 sm:p-7 max-w-3xl" aria-labelledby="titre-a11y">
        <h2 id="titre-a11y" class="text-2xl flex items-center gap-2"><Accessibility :size="24" aria-hidden="true" /> Pensé pour tous</h2>
        <p class="text-[var(--color-muted)]">Points travaillés sur cette page, avec les critères RGAA visés. Aucun audit certifié n'a été mené.</p>
        <ul class="list-disc pl-5">
          <li>Chaque champ a une étiquette et chaque groupe une légende (11.1, 11.5, 11.6).</li>
          <li>Tout se fait au clavier, avec un focus visible (7.3, 10.7).</li>
          <li>Les mises à jour sont annoncées aux lecteurs d'écran (7.5).</li>
          <li>Le graphique est décoratif : la liste dit la même chose en texte (1.2, 3.1).</li>
        </ul>
        <p>Vous voulez un agent de ce type pour votre métier ? <NuxtLink to="/contact" class="underline text-[var(--color-accent)]">Parlons-en</NuxtLink>.</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.panneau {
  background: color-mix(in srgb, var(--color-surface) 92%, transparent);
  border: 1px solid color-mix(in srgb, var(--color-accent) 20%, transparent);
  border-radius: 1rem;
  position: relative;
}
h2:focus-visible { outline: 2px solid var(--color-accent); }
fieldset { border: 0; padding: 0; min-width: 0; }
legend { font-weight: 600; font-size: var(--fs-14); margin-bottom: .5rem; }
.choix { display: flex; flex-wrap: wrap; gap: .5rem; }
.choix label { position: relative; cursor: pointer; }
.choix input { position: absolute; opacity: 0; inset: 0; width: 100%; height: 100%; cursor: pointer; }
.choix span {
  display: flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px; padding: 0 1rem;
  border: 1px solid var(--color-muted); border-radius: 999px; font-size: var(--fs-14);
}
.choix input:checked + span { background: var(--color-accent); border-color: var(--color-accent); color: var(--color-on-accent); font-weight: 600; }
.choix input:focus-visible + span { outline: 2px solid var(--color-accent); outline-offset: 3px; }
.case { display: flex; align-items: center; gap: .75rem; min-height: 44px; font-size: var(--fs-14); cursor: pointer; }
.case input { width: 1.25rem; height: 1.25rem; flex: none; accent-color: var(--color-accent); }
.alerte, .jalon { border-left: 4px solid var(--color-accent); padding: .5rem 0 .5rem 1rem; }
.jalon { margin-bottom: 1.5rem; }
.alerte { border-color: var(--color-danger); }
.profil { display: grid; grid-template-columns: repeat(7, 1fr); gap: .5rem; height: 9rem; border-bottom: 1px solid var(--color-muted); margin-bottom: 2rem; }
.colonne { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; position: relative; }
.colonne span { position: absolute; bottom: -1.5rem; font-size: var(--fs-12); color: var(--color-muted); }
.barre { width: 100%; border-radius: 6px 6px 0 0; transition: height var(--t-ui) var(--ease); }
.barre.facile { background: var(--color-secondary); }
.barre.soutenue { background: var(--color-accent); }
.barre.renfort { background: var(--color-muted); }
.jours { margin-top: .5rem; }
.jours li { display: grid; grid-template-columns: 6.5rem 1fr; gap: .75rem; padding: .625rem 0; border-top: 1px solid color-mix(in srgb, var(--color-muted) 35%, transparent); }
.nom { color: var(--color-muted); font-size: var(--fs-14); }
.mot { margin-top: 1rem; font-family: var(--font-title); font-size: var(--fs-20); line-height: 1.5; }
@media (prefers-reduced-motion: reduce) { .barre { transition: none; } }
</style>
