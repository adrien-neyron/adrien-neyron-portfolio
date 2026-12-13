import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { LOOP_TEXT_DEFAULTS as d, LEGACY_MAP_TEXTS, LEGACY_TOOLS_EYEBROWS, STEP_NAMES, unlegacy, withoutStepName } from '~/data/loopTexts'
import { titleHtml } from '~/utils/loopMarkup'

const markup = readFileSync(new URL('../../assets/loop/loop.html', import.meta.url), 'utf8')

describe('textes de l’accueil affichés dans /admin', () => {
  it.each([
    ['<p class="eyebrow who">', d.loopEyebrow, '</p>'],
    ['<h1 id="h1">', titleHtml(d.loopTitle), '</h1>'],   // une phrase par ligne (titleHtml), comme le titre saisi dans /admin
    ['<p class="lede">', d.loopLede, '</p>'],
    ['<p class="eyebrow">', d.loopToolsEyebrow, '</p>'],
    ['<p class="eq-b-t">', d.loopToolsTitle, '</p>'],
    ['<p class="sub">', d.loopToolsLede, '</p>'],
    ['<p class="eyebrow" id="mapEyebrow">', d.loopMapEyebrow, '</p>'],
    ['<h2 id="h-map">', d.loopMapTitle, '</h2>'],
  ])('loop.html contient %s avec le même texte', (open, text, close) => {
    expect(markup).toContain(open + text + close)
  })
})

describe('titre du hero : une phrase par ligne', () => {
  it('découpe après la ponctuation et échappe chaque phrase', () => {
    expect(titleHtml('Trouver le cap. Concevoir le chemin.')).toBe('<span class="ln">Trouver le cap.</span> <span class="ln">Concevoir le chemin.</span>')
    expect(titleHtml('A <b> & co ! Ensuite…  fin')).toBe('<span class="ln">A &lt;b&gt; &amp; co !</span> <span class="ln">Ensuite…</span> <span class="ln">fin</span>')
  })
  it('un titre sans ponctuation reste une ligne', () => {
    expect(titleHtml('  Trouver le cap  ')).toBe('<span class="ln">Trouver le cap</span>')
  })
})

describe('anciens textes de la carte (05/12/2026)', () => {
  it('un ancien défaut enregistré ne compte plus comme saisie ; un texte retapé reste', () => {
    expect(unlegacy('Un parcours, des projets', LEGACY_MAP_TEXTS)).toBe('')
    expect(unlegacy(' Les réalisations · Projets et études de cas ', LEGACY_MAP_TEXTS)).toBe('')
    expect(unlegacy('Mon titre', LEGACY_MAP_TEXTS)).toBe('Mon titre')
    expect(LEGACY_MAP_TEXTS).not.toContain(d.loopMapTitle)
    expect(LEGACY_MAP_TEXTS).not.toContain(d.loopMapEyebrow)
  })

  it('un surtitre de scène ne répète pas le nom de l’étape affiché dans l’en-tête', () => {
    for (const v of [d.loopToolsEyebrow, d.loopMapEyebrow]) for (const n of STEP_NAMES) expect(v.toLowerCase()).not.toContain(n.toLowerCase())
    const html = readFileSync('assets/loop/loop.html', 'utf8')
    for (const t of ['Expérience et profil', 'Missions et projets']) expect(html).toContain(t)
    expect(withoutStepName("L'ATELIER · PRESTATIONS")).toBe('PRESTATIONS')
    expect(withoutStepName('Le parcours – Profil')).toBe('Profil')
    expect(withoutStepName('Les realisations')).toBe('')
    expect(withoutStepName('Mon surtitre')).toBe('Mon surtitre')
    expect(withoutStepName("L'atelierX")).toBe("L'atelierX")
    expect(unlegacy("L'ATELIER · PRESTATIONS", LEGACY_TOOLS_EYEBROWS)).toBe('')
  })
})
