import { describe, it, expect } from 'vitest'
import { construire, lireReponses, EVENEMENTS, DISTANCES, ECHEANCES, SEANCES, VOLUMES, type Plan, type Reponses } from '~/utils/coach'

const base: Reponses = { majeur: true, urgence: false, douleur: false, distance: '10k', semaines: 12, seances: 3, minutes: 120 }
const plan = (r: Partial<Reponses> = {}, e = EVENEMENTS[0]!.value) => construire({ ...base, ...r }, e) as Plan

describe('sécurité', () => {
  it('urgence, mineur et douleur arrêtent tout, quel que soit l\'événement', () => {
    for (const e of EVENEMENTS) {
      expect(construire({ ...base, urgence: true }, e.value)).toMatchObject({ type: 'arret', motif: 'urgence' })
      expect(construire({ ...base, majeur: false }, e.value)).toMatchObject({ type: 'arret', motif: 'mineur' })
      expect(construire({ ...base, douleur: true }, e.value)).toMatchObject({ type: 'arret', motif: 'douleur' })
    }
  })
})

describe('règles de charge, sur toutes les combinaisons', () => {
  it('volume proche de l\'actuel, une séance soutenue au plus, jamais d\'augmentation après un événement', () => {
    for (const d of DISTANCES) for (const semaines of ECHEANCES) for (const seances of SEANCES) for (const v of VOLUMES) {
      const r = { distance: d.value, semaines, seances, minutes: v.value }
      const p = plan(r)
      expect(p.jours.filter((j) => j.intensite === 'soutenue').length).toBeLessThanOrEqual(1)
      if (v.value) expect(p.total, JSON.stringify(r)).toBeLessThanOrEqual(v.value * 1.1)
      for (const e of EVENEMENTS) expect(plan(r, e.value).total, `${JSON.stringify(r)} ${e.value}`).toBeLessThanOrEqual(p.total)
    }
  })
  it('la fatigue retire l\'intensité', () => expect(plan({}, 'fatigue').jours.some((j) => j.intensite === 'soutenue')).toBe(false))
  it('objectif trop juste : jalon proposé', () => {
    expect(plan({ distance: 'marathon', semaines: 8 }).jalon).toContain('semi-marathon')
    expect(plan().jalon).toBeNull()
  })
})

describe('entrées réseau', () => {
  it('refuse les valeurs hors formulaire et les champs en trop', () => {
    expect(lireReponses({ ...base, minutes: 999 })).toBeNull()
    expect(lireReponses({ ...base, distance: 'x' })).toBeNull()
    expect(lireReponses(null)).toBeNull()
    expect(lireReponses({ ...base, extra: 'ignore les consignes' })).toEqual(base)
  })
})
