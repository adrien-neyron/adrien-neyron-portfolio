// Restaure les préférences de lecture choisies lors d'une visite précédente (même clé que l'accueil).
export default defineNuxtPlugin(() => { useReadingPrefs().restore(); });
