import tailwindcss from "@tailwindcss/vite";
import { buildSecurityHeaders } from "./utils/securityHeaders";

export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },

  app: {
    head: {
      htmlAttrs: {
        lang: "fr",
      },
      // viewport-fit=cover (01/12/2026) : sans lui, env(safe-area-inset-*) vaut 0 sur iPhone et les réserves d'encoche (bande basse de l'accueil, en-tête et pied des pages) ne servaient à rien
      viewport: "width=device-width, initial-scale=1, viewport-fit=cover",
      // Polices (sous-ensemble latin, font-display: swap) : assets/css/fonts.css. Seule la serif du h1 est préchargée, par mise en page :
      // layouts/default.vue (Cordée Serif 600 droit) et components/loop/LoopHome.vue (accueil : Cordée Serif 500 italique). 28/11/2026.
    },
  },

  modules: [
    "@pinia/nuxt",
    "@nuxtjs/color-mode",
    "@nuxt/image",
    "@vueuse/motion/nuxt",
  ],

  colorMode: {
    classSuffix: "",       // génère class="dark" — compatible Tailwind dark:
    preference: "system",  // suit le réglage clair/sombre de l'appareil tant que le visiteur n'a rien choisi
    fallback: "light",
    storageKey: "color-mode",
  },

  vite: {
    plugins: [tailwindcss()],
  },

  routeRules: {
    // en-têtes de sécurité (CSP, nosniff, Referrer-Policy…) : production seulement, la CSP gênerait le rechargement à chaud du mode dev
    ...(process.env.NODE_ENV === "development" ? {} : { "/**": { headers: buildSecurityHeaders(process.env.AUTH0_DOMAIN) } }),
    "/admin/**": { ssr: false },
    "/callback":  { ssr: false },
    // ancien accueil « Camp de Base » : remplacé par la boucle (docs/audit-coherence.md, décision du 19/10/2026)
    "/camp-de-base": { redirect: { to: "/", statusCode: 301 } },
    "/outils": { redirect: { to: "/ai-tools", statusCode: 301 } },   // 07/12/2026 : /outils répondait 404 (seul /outils/allure-denivele existe) ; la page des outils est /ai-tools
  },

  // main.css (Tailwind + jetons du site) est importé par layouts/default.vue, layouts/admin.vue et
  // pages/admin/login.vue : l'accueil (layout « loop ») ne l'embarque pas dans son premier affichage.
  // wayfinder.css : viseur et trace de la navigation clavier (utils/wayfinder.ts), sur toutes les pages, accueil compris
  css: ["~/assets/css/fonts.css", "~/assets/css/type.css", "~/assets/css/motion.css", "~/assets/css/wayfinder.css"],

  typescript: {
    strict: true,
  },

  runtimeConfig: {
    mongodbUri:   process.env.MONGODB_URI    ?? "",
    postgresUrl:  process.env.POSTGRES_URL   ?? "",
    adminEmail:   process.env.ADMIN_EMAIL    ?? "adrien.neyron@gmail.com",
    blobReadWriteToken: process.env.BLOB_READ_WRITE_TOKEN ?? "",
    geminiApiKey: process.env.GEMINI_API_KEY ?? "",
    // Photos d'ambiance des projets : clé « Access Key » d'une app sur unsplash.com/oauth/applications
    // (serveur uniquement). Absente → pas de recherche auto, photos par défaut de data/projects.ts.
    unsplashAccessKey: process.env.UNSPLASH_ACCESS_KEY ?? "",
    // Formulaire de contact (POST /api/contact) : Resend, offre gratuite. Clé absente → l'API répond 503.
    resendApiKey: process.env.RESEND_API_KEY ?? "",
    contactTo:    process.env.CONTACT_TO ?? process.env.ADMIN_EMAIL ?? "adrien.neyron@gmail.com",
    contactFrom:  process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
    public: {
      // URL publique du site (canonical, Open Graph, sitemap) : à changer au passage au domaine propre
      siteUrl: process.env.SITE_URL ?? "https://adrienneyronportfolio.vercel.app",
      auth0Domain:   process.env.AUTH0_DOMAIN    ?? "",
      auth0ClientId: process.env.AUTH0_CLIENT_ID ?? "",
    },
  },
});
