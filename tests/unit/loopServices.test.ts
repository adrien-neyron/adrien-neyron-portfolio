import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { SERVICES_DEFAULT, SERVICES_TITLE_DEFAULT, SERVICES_NOTE_DEFAULT, cleanServices } from '~/data/loopServices'
import { applyLoopContent, servicesHtml } from '~/utils/loopMarkup'

const markup = readFileSync(new URL('../../assets/loop/loop.html', import.meta.url), 'utf8')

describe('L’atelier : vitrine des offres de service (« Mes instruments » retiré le 23/11/2026)', () => {
  it('loop.html porte les trois offres par défaut, générées par servicesHtml (même balisage que l’admin)', () => {
    expect(SERVICES_DEFAULT).toHaveLength(3)
    expect(markup).toContain(`<ol class="svc" id="svcList">${servicesHtml(SERVICES_DEFAULT)}</ol>`)
    expect(markup).toContain(`<h2 id="h-svc">${SERVICES_TITLE_DEFAULT}</h2>`)
    expect(markup).toContain(`<p class="svc-note">${SERVICES_NOTE_DEFAULT.replace(/'/g, "'")}</p>`)
  })

  it('aucun tarif affiché, le pré-audit ne se présente pas comme un audit RGAA officiel, appel au contact vers /contact', () => {
    const txt = JSON.stringify(SERVICES_DEFAULT) + SERVICES_NOTE_DEFAULT
    expect(txt).not.toMatch(/€|\d\s?euros?|\bHT\b|tarif\s?:/i)
    expect(SERVICES_DEFAULT[2].text).toContain('pas un audit RGAA officiel')
    expect(markup).toMatch(/class="eq-more svc-cta"><a class="eq-cta" href="\/contact"/)
  })

  it('« Mes instruments » masqué : second temps, carte des outils, fil et cartes #tools en hidden', () => {
    for (const id of ['eqB', 'eqHud', 'eqWire', 'tools', 'toolLines']) expect(markup).toMatch(new RegExp(`id="${id}"[^>]*hidden`))
  })

  it('chaque offre : titre h3 avec numéro décoratif, phrase-titre, description ; technologies non affichées', () => {
    const h = servicesHtml([{ title: 'A & B', lead: 'Faire <bien>.', text: '<b>x</b>', tags: ['Vue.js', 'RGAA'] }])
    expect(h).toBe('<li class="svc-i"><h3 class="svc-t"><span class="svc-n" aria-hidden="true">01 — </span>A &amp; B</h3><p class="svc-h">Faire &lt;bien&gt;.</p><p class="svc-d">&lt;b&gt;x&lt;/b&gt;</p></li>')
    expect(servicesHtml([{ title: 'Sans', text: 'T', tags: [] }])).not.toContain('svc-h')
  })

  it('phrase-titre : un domaine enregistré avant le champ reprend celle du domaine par défaut de même titre', () => {
    expect(cleanServices([{ title: 'pré-audit technique de composants ou de parcours', text: 'x', tags: [] }])[0].lead).toBe('Savoir où vous en êtes, et par où commencer.')
    expect(cleanServices([{ title: 'Autre', text: 'x', tags: [] }])[0].lead).toBe('')
    expect(cleanServices([{ title: 'Remédiation de composants Vue 3 / Nuxt', lead: ' Mon accroche ', text: 'x', tags: [] }])[0].lead).toBe('Mon accroche')
  })

  it('textes de l’admin : remplacent liste, titre et phrase ; vide = défaut ; 3 offres au plus', () => {
    const out = applyLoopContent(markup, { servicesHead: { title: 'Mes services', note: '' }, services: [{ title: 'Un', text: 'Texte', tags: ['T'] }, { title: '', text: 'sans titre', tags: [] }] })
    expect(out).toContain('<h2 id="h-svc">Mes services</h2>')
    expect(out).toContain(`<p class="svc-note">${SERVICES_NOTE_DEFAULT}</p>`)
    expect(out).toContain(`<ol class="svc" id="svcList">${servicesHtml([{ title: 'Un', text: 'Texte', tags: ['T'] }])}</ol>`)
    expect(applyLoopContent(markup, { services: [] })).toContain(servicesHtml(SERVICES_DEFAULT))
    expect(cleanServices(Array.from({ length: 6 }, (_, i) => ({ title: 'S' + i, text: '', tags: [] })))).toHaveLength(3)
    expect(cleanServices(null)).toEqual([])
  })
})
