import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { SERVICES_DEFAULT, SERVICES_TITLE_DEFAULT, SERVICES_NOTE_DEFAULT, cleanServices } from '~/data/loopServices'
import { applyLoopContent, servicesHtml } from '~/utils/loopMarkup'

const markup = readFileSync(new URL('../../assets/loop/loop.html', import.meta.url), 'utf8')

describe('L’atelier en deux temps : domaines d’intervention puis « Mes instruments »', () => {
  it('loop.html porte les quatre domaines par défaut, générés par servicesHtml (même balisage que l’admin)', () => {
    expect(SERVICES_DEFAULT).toHaveLength(4)
    expect(markup).toContain(`<ol class="svc" id="svcList">${servicesHtml(SERVICES_DEFAULT)}</ol>`)
    expect(markup).toContain(`<h2 id="h-svc">${SERVICES_TITLE_DEFAULT}</h2>`)
    expect(markup).toContain(`<p class="svc-note">${SERVICES_NOTE_DEFAULT.replace(/'/g, "'")}</p>`)
  })

  it('domaines (#eqA) avant le laboratoire (#eqB), qui garde titre, paragraphe et lien vers /ai-tools', () => {
    const a = markup.indexOf('id="eqA"'), b = markup.indexOf('id="eqB"'), w = markup.indexOf('<svg class="eq-wire"')
    expect(a).toBeGreaterThan(0); expect(b).toBeGreaterThan(a)
    const lab = markup.slice(b, w)
    expect(lab).toContain('<h3 class="lab-h">Mes instruments</h3>')
    expect(lab).toMatch(/<h2>[^<]+<\/h2>/)
    expect(lab).toContain('id="eqMore"')
  })

  it('chaque domaine : titre h3 avec numéro décoratif, phrase-titre, description, technologies annoncées', () => {
    const h = servicesHtml([{ title: 'A & B', lead: 'Faire <bien>.', text: '<b>x</b>', tags: ['Vue.js', 'RGAA'] }])
    expect(h).toBe('<li class="svc-i"><h3 class="svc-t"><span class="svc-n" aria-hidden="true">01 — </span>A &amp; B</h3><p class="svc-h">Faire &lt;bien&gt;.</p><p class="svc-d">&lt;b&gt;x&lt;/b&gt;</p><p class="svc-k"><span class="sr-only">Technologies : </span>Vue.js · RGAA</p></li>')
    expect(servicesHtml([{ title: 'Sans', text: 'T', tags: [] }])).not.toContain('svc-h')
  })

  it('phrase-titre : un domaine enregistré avant le champ reprend celle du domaine par défaut de même titre', () => {
    expect(cleanServices([{ title: 'accessibilité numérique', text: 'x', tags: [] }])[0].lead).toBe('Rendre les interfaces accessibles.')
    expect(cleanServices([{ title: 'Autre', text: 'x', tags: [] }])[0].lead).toBe('')
    expect(cleanServices([{ title: 'Applications web', lead: ' Mon accroche ', text: 'x', tags: [] }])[0].lead).toBe('Mon accroche')
  })

  it('textes de l’admin : remplacent liste, titre et phrase ; vide = défaut ; 4 domaines au plus', () => {
    const out = applyLoopContent(markup, { servicesHead: { title: 'Mes services', note: '' }, services: [{ title: 'Un', text: 'Texte', tags: ['T'] }, { title: '', text: 'sans titre', tags: [] }] })
    expect(out).toContain('<h2 id="h-svc">Mes services</h2>')
    expect(out).toContain(`<p class="svc-note">${SERVICES_NOTE_DEFAULT}</p>`)
    expect(out).toContain(`<ol class="svc" id="svcList">${servicesHtml([{ title: 'Un', text: 'Texte', tags: ['T'] }])}</ol>`)
    expect(applyLoopContent(markup, { services: [] })).toContain(servicesHtml(SERVICES_DEFAULT))
    expect(cleanServices(Array.from({ length: 6 }, (_, i) => ({ title: 'S' + i, text: '', tags: [] })))).toHaveLength(4)
    expect(cleanServices(null)).toEqual([])
  })
})
