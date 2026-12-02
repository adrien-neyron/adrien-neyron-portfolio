import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { SERVICES_DEFAULT, SERVICES_TITLE_DEFAULT, SERVICES_NOTE_DEFAULT, cleanServices } from '~/data/loopServices'
import { applyLoopContent, servicesHtml } from '~/utils/loopMarkup'

const markup = readFileSync(new URL('../../assets/loop/loop.html', import.meta.url), 'utf8')

describe('L’atelier : vitrine des offres de service (« Mes instruments » retiré le 23/11/2026)', () => {
  it('loop.html porte les quatre offres par défaut, générées par servicesHtml (même balisage que l’admin)', () => {
    expect(SERVICES_DEFAULT).toHaveLength(4)
    expect(markup).toContain(`<ol class="svc" id="svcList">${servicesHtml(SERVICES_DEFAULT)}</ol>`)
    expect(markup).toContain(`<h2 id="h-svc">${SERVICES_TITLE_DEFAULT}</h2>`)
    expect(markup).toContain(`<p class="svc-note">${SERVICES_NOTE_DEFAULT.replace(/'/g, "'")}</p>`)
  })

  it('deux offres prioritaires (01, 02) ; chaque offre a phrase-titre, prestations et technologies', () => {
    expect(SERVICES_DEFAULT.map((s) => !!s.priority)).toEqual([true, true, false, false])
    for (const s of SERVICES_DEFAULT) {
      expect(s.lead).toBeTruthy()
      expect(s.items?.length).toBeGreaterThan(0)
      expect(s.tags.length).toBeGreaterThan(0)
    }
  })

  it('aucun tarif affiché, aucune offre ne se dit « audit RGAA officiel », appel au contact vers /contact', () => {
    const txt = JSON.stringify(SERVICES_DEFAULT) + SERVICES_NOTE_DEFAULT
    expect(txt).not.toMatch(/€|\d\s?euros?|\bHT\b|tarif\s?:/i)
    expect(txt).not.toMatch(/audit RGAA officiel|auditeur certifié/i)
    expect(markup).toMatch(/class="eq-more svc-cta"><a class="eq-cta" href="\/contact"/)
  })

  it('« Mes instruments » masqué : second temps, carte des outils, fil et cartes #tools en hidden', () => {
    for (const id of ['eqB', 'eqHud', 'eqWire', 'tools', 'toolLines']) expect(markup).toMatch(new RegExp(`id="${id}"[^>]*hidden`))
  })

  it('carte entière cliquable (bouton = titre, flèche ↗ décorative), sans badge (mise en avant seule), phrase-titre, description, puis « Voir les prestations » (details)', () => {
    const h = servicesHtml([{ title: 'A & B', priority: true, lead: 'Faire <bien>.', text: '<b>x</b>', items: ['Un.', 'Deux.'], examples: 'Exemples : X.', tags: ['Vue.js', 'RGAA'] }])
    expect(h).toBe('<li class="svc-i svc-prio"><h3 class="svc-t"><button type="button" class="svc-go" aria-haspopup="dialog"><span class="svc-n" aria-hidden="true">01 — </span>A &amp; B</button></h3><span class="svc-ar" aria-hidden="true">↗</span>'
      + '<p class="svc-h">Faire &lt;bien&gt;.</p><p class="svc-d">&lt;b&gt;x&lt;/b&gt;</p>'
      + '<details class="svc-x"><summary>Voir les prestations<span class="sr-only"> : A &amp; B</span></summary>'
      + '<ul class="svc-l"><li>Un.</li><li>Deux.</li></ul><p class="svc-e">Exemples : X.</p>'
      + '<p class="svc-k"><span class="sr-only">Technologies : </span>Vue.js · RGAA</p></details></li>')
    const bare = servicesHtml([{ title: 'Sans', text: 'T', tags: [] }])
    expect(bare).not.toContain('svc-h'); expect(bare).not.toContain('svc-b'); expect(bare).not.toContain('<details')
  })

  it('phrase-titre : une offre enregistrée avant le champ reprend celle de l’offre par défaut de même titre', () => {
    expect(cleanServices([{ title: 'automatisation & ia', text: 'x', tags: [] }])[0].lead).toBe('Moins de saisies manuelles, moins d’oublis : des flux automatisés là où ça compte.')
    expect(cleanServices([{ title: 'Autre', text: 'x', tags: [] }])[0].lead).toBe('')
    expect(cleanServices([{ title: 'Applications métier', lead: ' Mon accroche ', text: 'x', tags: [] }])[0].lead).toBe('Mon accroche')
  })

  it('nettoyage : prestations vides retirées (6 au plus), priorité seulement si vraie, exemples rognés', () => {
    const [s] = cleanServices([{ title: 'T', text: '', tags: [], priority: 'oui', items: [' a ', '', 'b', 'c', 'd', 'e', 'f', 'g'], examples: ' Ex. ' }])
    expect(s.priority).toBe(false)
    expect(s.items).toEqual(['a', 'b', 'c', 'd', 'e', 'f'])
    expect(s.examples).toBe('Ex.')
  })

  it('textes de l’admin : remplacent liste, titre et phrase ; vide = défaut ; 4 offres au plus', () => {
    const out = applyLoopContent(markup, { servicesHead: { title: 'Mes services', note: '' }, services: [{ title: 'Un', text: 'Texte', tags: ['T'] }, { title: '', text: 'sans titre', tags: [] }] })
    expect(out).toContain('<h2 id="h-svc">Mes services</h2>')
    expect(out).toContain(`<p class="svc-note">${SERVICES_NOTE_DEFAULT}</p>`)
    expect(out).toContain(`<ol class="svc" id="svcList">${servicesHtml([{ title: 'Un', text: 'Texte', tags: ['T'] }])}</ol>`)
    expect(applyLoopContent(markup, { services: [] })).toContain(servicesHtml(SERVICES_DEFAULT))
    expect(cleanServices(Array.from({ length: 6 }, (_, i) => ({ title: 'S' + i, text: '', tags: [] })))).toHaveLength(4)
    expect(cleanServices(null)).toEqual([])
  })
  it('liens de cartes distincts (WCAG 2.4.4) et appel « Demander une remédiation » sur l’offre 02 (01/12/2026)', () => {
    const d = cleanServices(SERVICES_DEFAULT)
    const labels = d.map((x) => x.more)
    expect(labels).toEqual(['Voir les prestations web', 'Voir la remédiation', 'Voir les applications', "Voir l'automatisation"])
    expect(new Set(labels).size).toBe(labels.length)
    // offre enregistrée avant l'ajout des champs : libellé et appel repris par titre
    const old = cleanServices([{ title: 'Accessibilité & qualité', text: 'x', tags: ['RGAA'] }])[0]
    expect(old.more).toBe('Voir la remédiation'); expect(old.cta).toBe('Demander une remédiation')
    const h = servicesHtml(d)
    expect(h).toContain('<summary>Voir la remédiation<span class="sr-only"> : Accessibilité &amp; qualité</span></summary>')
    expect(h).toContain('<p class="svc-a"><a href="/contact">Demander une remédiation</a></p>')
    expect(h.match(/class="svc-a"/g)).toHaveLength(1)
  })
  it('titre : tiret insécable (pas de coupure « FRONT- / END ») et une seule zone de clic par carte (01/12/2026)', () => {
    const h = servicesHtml([{ title: 'Interfaces front-end', text: 'x', tags: ['Vue.js'], items: ['Un.'] }])
    expect(h).toContain('</span>Interfaces front\u2011end</button>')
    expect(h.match(/<button /g)).toHaveLength(1)
  })
})
