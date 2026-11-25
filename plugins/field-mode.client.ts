// Restaure le mode terrain choisi lors d'une visite précédente (même clé que l'accueil).
export default defineNuxtPlugin(() => { useFieldMode().restore(); });
