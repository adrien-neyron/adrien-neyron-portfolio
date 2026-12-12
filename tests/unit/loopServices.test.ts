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

  it('deux niveaux (02/12/2026) : une offre principale mise en avant, trois compactes ; chacune a technologies, phrase, prestations et fiche', () => {
    expect(SERVICES_DEFAULT.map((s) => !!s.priority)).toEqual([true, false, false, false])
    expect(SERVICES_DEFAULT[0].kicker).toBe('Offre principale')
    expect(SERVICES_DEFAULT[0].points).toHaveLength(4)
    expect(SERVICES_DEFAULT[0].refs).toBe('DGFiP · Hello Stay · RunFit Advisor')
    for (const s of SERVICES_DEFAULT) {
      expect(s.lead).toBeTruthy(); expect(s.stack).toBeTruthy()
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

  it('carte (02/12/2026) : offre principale (surtitre, titre, pictogramme, technologies, phrase, points, références, bouton « Découvrir mon approche ») ; détails dans la fiche', () => {
    const h = servicesHtml([{ title: 'A & B', kicker: 'Offre principale', stack: 'Vue · TS', priority: true, lead: 'Faire <bien>.', points: ['P1.'], refs: 'X · Y', text: '<b>x</b>', items: ['Un.'], examples: 'Exemples : X.', tags: ['Vue.js'], more: 'Découvrir mon approche' }])
    expect(h.startsWith('<li class="svc-i svc-main svc-o1 svc-prio"><p class="svc-kk"><span class="svc-n">01</span> · Offre principale</p><h3 class="svc-t">A &amp; B</h3><span class="svc-ic" aria-hidden="true"><svg')).toBe(true)
    expect(h).toContain('<p class="svc-s"><span class="sr-only">Technologies : </span>Vue\u00a0· TS</p><p class="svc-h">Faire &lt;bien&gt;.</p><ul class="svc-p"><li>P1.</li></ul><p class="svc-r"><span class="sr-only">Références : </span>X · Y</p>')
    expect(h).toContain('<button type="button" class="svc-go" aria-haspopup="dialog">Découvrir mon approche<span class="sr-only"> : A &amp; B</span><span class="svc-ar" aria-hidden="true">+</span></button>')
    expect(h).toContain('<details class="svc-x"><summary>Découvrir mon approche<span class="sr-only"> : A &amp; B</span></summary><p class="svc-d">&lt;b&gt;x&lt;/b&gt;</p><ul class="svc-l"><li>Un.</li></ul>')
    // offres suivantes : compactes (numéro dans le titre, ni points ni références sur la carte)
    const sub = servicesHtml([{ title: 'Z', text: '', tags: [] }, { title: 'Accessibilité', stack: 'RGAA', lead: 'L.', points: ['ignoré'], refs: 'ignoré', text: 'T', tags: [] }])
    expect(sub).toContain('<li class="svc-i svc-sub svc-o2"><h3 class="svc-t"><span class="svc-n" aria-hidden="true">02</span> Accessibilité</h3>')
    expect(sub).not.toContain('ignoré')
    // offre compacte : phrase descriptive sous le titre, puis les technologies (02/12/2026)
    expect(sub).toMatch(/<\/h3><span class="svc-ic"[\s\S]*?<\/span><p class="svc-h">L\.<\/p><p class="svc-s">/)
    const bare = servicesHtml([{ title: 'Sans', text: '', tags: [] }])
    expect(bare).not.toContain('svc-h'); expect(bare).not.toContain('<details')
  })

  it('phrase-titre : une offre enregistrée avant le champ reprend celle de l’offre par défaut de même titre', () => {
    expect(cleanServices([{ title: 'automatisation & ia', text: 'x', tags: [] }])[0].lead).toBe('Fluidifier les processus et réduire les tâches manuelles.')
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
  it('brief étape 02 (02/12/2026) : chapeau, 4e point de l’offre principale, phrases des offres compactes ; technologies sans « · » en début de ligne', () => {
    expect(SERVICES_NOTE_DEFAULT).toBe("Je conçois des interfaces accessibles et des outils métier fiables. De l'architecture front-end à l'intégration, je livre des bases simples à faire évoluer.")
    expect(SERVICES_DEFAULT[0].points?.[3]).toBe('Intégration fluide à vos API existantes.')
    expect(SERVICES_DEFAULT.slice(1).map((s) => s.lead)).toEqual(['Conformité, audits et expérience inclusive.', 'Outils sur mesure alignés sur vos usages.', 'Fluidifier les processus et réduire les tâches manuelles.'])
    expect(servicesHtml(SERVICES_DEFAULT)).not.toMatch(/class="svc-s">(?:(?!<\/p>).)* ·/)
  })

  it('boutons harmonisés « Découvrir… », nom distinct par carte (WCAG 2.4.4 / 2.5.3) et « Demander une remédiation » sur l’offre 02', () => {
    const d = cleanServices(SERVICES_DEFAULT)
    expect(d.map((x) => x.more)).toEqual(['Découvrir mon approche', "Ouvrir les détails de l'offre", "Ouvrir les détails de l'offre", "Ouvrir les détails de l'offre"])
    const h = servicesHtml(d)
    const names = [...h.matchAll(/class="svc-go"[^>]*>([^<]*)<span class="sr-only">([^<]*)<\/span>/g)].map((m) => m[1] + m[2])
    expect(new Set(names).size).toBe(4)   // libellé visible en tête du nom, puis le titre
    expect(h).toContain('<p class="svc-a"><a href="/contact">Demander une remédiation</a></p>')
    expect(h.match(/class="svc-a"/g)).toHaveLength(1)
    // offres enregistrées avant le 02/12/2026 (anciens titres) : nouveaux champs repris de l'offre par défaut correspondante
    const old = cleanServices([{ title: 'Qualité & accessibilité numérique', text: 'x', tags: ['RGAA'] }, { title: 'Interfaces front-end Vue 3 & TypeScript', text: 'x', tags: [] }])
    expect(old[0].more).toBe("Ouvrir les détails de l'offre"); expect(old[0].cta).toBe('Demander une remédiation'); expect(old[0].stack).toBe('RGAA · WCAG · ARIA')
    expect(old[1].kicker).toBe('Offre principale'); expect(old[1].points).toHaveLength(4)
  })
  it('titre : tiret insécable (pas de coupure « FRONT- / END ») et une seule zone de clic par carte (bouton « Découvrir », son ::after couvre la carte)', () => {
    const h = servicesHtml([{ title: 'Interfaces front-end', text: 'x', tags: ['Vue.js'], items: ['Un.'] }])
    expect(h).toContain('<h3 class="svc-t">Interfaces front\u2011end</h3>')
    expect(h.match(/<button /g)).toHaveLength(1)
  })
  it('second bouton de la fiche (09/12/2026) : « Voir un agent IA à l\'œuvre » vers /ai-tools, sur l’offre Automatisation & IA seulement', () => {
    const avec = SERVICES_DEFAULT.filter((s) => s.demo)
    expect(avec).toHaveLength(1)
    expect(avec[0].title).toBe('Automatisation & IA')
    expect(avec[0].demoHref).toBe('/ai-tools')
    const h = servicesHtml(SERVICES_DEFAULT)
    expect(h.match(/class="svc-b"/g)).toHaveLength(1)
    expect(h).toContain('<p class="svc-b"><a href="/ai-tools">Voir un agent IA à l\'œuvre</a></p>')
  })
  it('second bouton : chemin interne seulement (pas de lien externe, de « // » ni de schéma) ; offres déjà enregistrées reprennent le défaut', () => {
    const base = { title: 'Applications métier', text: 'x', tags: ['Vue'] }
    expect(cleanServices([{ ...base, demo: 'Voir', demoHref: 'https://exemple.fr' }])[0].demoHref).toBe('')
    expect(cleanServices([{ ...base, demo: 'Voir', demoHref: '//exemple.fr' }])[0].demoHref).toBe('')
    expect(cleanServices([{ ...base, demo: 'Voir', demoHref: 'javascript:alert(1)' }])[0].demoHref).toBe('')
    expect(cleanServices([{ ...base, demo: 'Voir', demoHref: '/ai-tools' }])[0].demoHref).toBe('/ai-tools')
    const ancien = cleanServices([{ title: 'Automatisation & IA', text: 'x', tags: ['Make'] }])[0]
    expect(ancien.demo).toBe('Voir un agent IA à l\'œuvre'); expect(ancien.demoHref).toBe('/ai-tools')
  })
})
