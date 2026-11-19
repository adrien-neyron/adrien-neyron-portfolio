import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { NAV_STEPS, NAV_LINKS, NAV_SECONDARY, sceneHref } from '~/data/navigation'

describe('navigation unique', () => {
  it('5 étapes, métaphore + libellé, pas de page en double', () => {
    expect(NAV_STEPS).toHaveLength(5)
    NAV_STEPS.forEach((s) => { expect(s.metaphor).toBeTruthy(); expect(s.label).toBeTruthy(); expect(s.links.length).toBeGreaterThan(0) })
    const paths = NAV_LINKS.map((l) => l.path)
    expect(new Set(paths).size).toBe(paths.length)
    expect(paths).toEqual(['/', '/ai-tools', '/projects', '/about', '/contact', '/carnet'])
  })

  it('découpage du 19/11/2026 : 01 Le cap → 05 La prochaine cordée, puis 06 Le carnet en entrée secondaire', () => {
    expect(NAV_STEPS.map((s) => s.metaphor)).toEqual(['Le cap', "L'atelier", 'Les réalisations', 'Le parcours', 'La prochaine cordée'])
    expect(NAV_SECONDARY.metaphor).toBe('Le carnet')
    expect(NAV_SECONDARY.links.map((l) => l.path)).toEqual(['/carnet'])
    const html = readFileSync(new URL('../../assets/loop/loop.html', import.meta.url), 'utf8')
    expect(html).toMatch(/<ul class="sec-nav"><li><a href="\/carnet">.*<span class="m">Le carnet<\/span><span class="l">Blog, notes de terrain et veille<\/span><\/a>/)
  })

  it('le menu de l’accueil (loop.html) porte les mêmes métaphores et libellés, dans le même ordre', () => {
    const html = readFileSync(new URL('../../assets/loop/loop.html', import.meta.url), 'utf8')
    const menu = html.slice(html.indexOf('id="railNav"'))
    const items = [...menu.matchAll(/<span class="m">([^<]+)<\/span><span class="l">([^<]+)<\/span>/g)].slice(0, 5).map((m) => [m[1], m[2]])
    expect(items).toEqual(NAV_STEPS.map((s) => [s.metaphor, s.label]))
  })

  it('chaque étape mène à une scène de l’accueil, et le bouton du menu de la boucle porte la même ancre', () => {
    expect(NAV_STEPS.map(sceneHref)).toEqual(['/', '/#equiper', '/#ascension', '/#randonneur', '/#bivouac'])
    const html = readFileSync(new URL('../../assets/loop/loop.html', import.meta.url), 'utf8')
    const menu = html.slice(html.indexOf('id="railNav"'))
    const hashes = [...menu.matchAll(/data-h="([^"]+)"/g)].slice(0, 5).map((m) => m[1])
    expect(hashes).toEqual(NAV_STEPS.map((s) => s.scene || 'accueil'))
  })
})
