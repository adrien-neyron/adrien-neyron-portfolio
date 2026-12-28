import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { gotoReady } from './helpers'

/**
 * axe sur la boucle ANIMÉE de l'accueil (audit Awwwards du 09/12/2026, P0-4).
 * `a11y.spec.ts` s'exécute en `reducedMotion: 'reduce'` : l'accueil y est en vue statique, la scène 3D n'est jamais testée.
 * Ici : mouvement normal, trois scènes (premier écran, carte, bivouac), thèmes clair et sombre.
 *
 * `color-contrast` est exclu : le texte est posé sur une scène 3D en mouvement, axe ne peut pas calculer le fond (résultat
 * « incomplet », non fiable). Le contraste reste couvert par a11y.spec.ts (vue statique, cliquet a11y-baseline.json) et
 * par les mesures sur pixels documentées dans docs/. Toute autre règle doit être à 0 violation.
 *
 * Si le navigateur de test bascule seul en vue statique (appareil jugé léger, WebGL absent), le test est ignoré avec un
 * message explicite plutôt que de passer en testant autre chose.
 */
const SCENES = [
  { name: 'premier écran', path: '/' },
  { name: 'carte des étapes', path: '/#ascension' },
  { name: 'bivouac', path: '/#bivouac' },
]

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`axe — boucle animée, thème ${scheme}`, () => {
    test.use({ colorScheme: scheme, reducedMotion: 'no-preference' })
    for (const scene of SCENES) {
      test(scene.name, async ({ page }) => {
        test.setTimeout(90_000)
        await gotoReady(page, scene.path)
        await page.waitForSelector('html.loop-live', { timeout: 45_000 }).catch(() => {})
        const isStatic = await page.evaluate(() => document.body.classList.contains('static'))
        test.skip(isStatic, 'Vue statique active (appareil léger, WebGL absent ou préférence) : la boucle animée n’a pas pu être testée ici.')
        await page.waitForTimeout(3000)   // le temps que la scène demandée s'affiche et que les fondus s'achèvent

        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .disableRules(['color-contrast'])
          .analyze()

        const report = violations
          .map((v) => `${v.id} (${v.impact}) : ${v.help}\n` + v.nodes.slice(0, 5).map((n) => `   ${n.target.join(' ')}`).join('\n'))
          .join('\n')
        expect(violations.length, `\nViolations d'accessibilité (boucle animée, ${scene.name}, ${scheme}) :\n${report}\n`).toBe(0)
      })
    }
  })
}
