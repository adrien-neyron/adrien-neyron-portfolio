// ESLint 9 (flat config). Les dépendances sont déclarées dans package.json (devDependencies) : npm install suffit.
// « essential » = seulement les vraies erreurs (pas de bruit de mise en forme) ; vuejs-accessibility = règles RGAA/WCAG sur les templates.
import tseslint from "typescript-eslint";
import vue from "eslint-plugin-vue";
import a11y from "eslint-plugin-vuejs-accessibility";

export default [
  {
    ignores: [
      ".nuxt/**", ".output/**", ".vercel/**", "node_modules/**", "coverage/**", "playwright-report/**", "test-results/**",
      "assets/loop/**",   // boucle 3D : JS/CSS compilés à la main, hors périmètre du lint
      "public/**", "content/**", "Claude outputs/**", "models-src/**",
    ],
  },
  ...tseslint.configs.recommended,
  ...vue.configs["flat/essential"],
  ...a11y.configs["flat/recommended"],
  { files: ["**/*.vue"], languageOptions: { parserOptions: { parser: tseslint.parser } } },
  {
    rules: {
      "vue/multi-word-component-names": "off",   // pages Nuxt (index.vue, about.vue…)
      // un label est valide s'il enveloppe son champ OU s'il le désigne par for/id (la valeur par défaut exige les deux : faux positifs)
      "vuejs-accessibility/label-has-for": ["error", { required: { some: ["nesting", "id"] } }],
      // rôles explicites tolérés : ul role="list" (Safari / VoiceOver retirent la sémantique de liste quand list-style est none), header role="banner"
      "vuejs-accessibility/no-redundant-roles": ["error", { nav: ["navigation"], ul: ["list"], header: ["banner"] }],
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
    },
  },
  // script de build en CommonJS (postcss)
  { files: ["**/*.cjs"], rules: { "@typescript-eslint/no-require-imports": "off" } },
];
