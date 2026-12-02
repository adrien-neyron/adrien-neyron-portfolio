import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { gotoReady } from './helpers'

/** Mode terrain (L6) : activé depuis « Outils », mémorisé, appliqué à la page suivante ; 0 violation axe hors contraste. */
test.describe('Mode terrain', () => {
  test.use({ reducedMotion: 'reduce' })

  test('mémorisé et appliqué sur une autre page, sans violation axe', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('field-mode', '1'))
    await gotoReady(page, '/about')
    await expect(page.locator('html')).toHaveClass(/field-mode/)
    const size = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)
    expect(parseFloat(size)).toBeGreaterThanOrEqual(18)
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(violations.filter((v) => v.id !== 'color-contrast').map((v) => v.id)).toEqual([])
    expect(violations.find((v) => v.id === 'color-contrast')?.nodes.length ?? 0).toBe(0)
  })

  test('bascule par le bouton « Mode terrain » du panneau Outils', async ({ page }) => {
    await gotoReady(page, '/about')
    await page.getByRole('button', { name: /^Outils/ }).first().click()
    const btn = page.getByRole('button', { name: /Mode terrain/ })
    await expect(btn).toHaveAttribute('aria-pressed', 'false')
    await btn.click()
    await expect(btn).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('html')).toHaveClass(/field-mode/)
    expect(await page.evaluate(() => localStorage.getItem('field-mode'))).toBe('1')
  })

  test('accueil : le mode terrain active la vue statique et son bouton est enfoncé', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('field-mode', '1'))
    await gotoReady(page, '/')
    await expect(page.locator('html')).toHaveClass(/field-mode/)
    await expect(page.locator('body')).toHaveClass(/static/, { timeout: 20_000 })   // même délai que les autres tests de vue statique (démarrage de la boucle)
    await expect(page.locator('#tgField')).toHaveAttribute('aria-pressed', 'true')
  })
})
