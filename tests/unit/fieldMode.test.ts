import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { FIELD_MODE_KEY, readFieldMode, writeFieldMode } from '~/utils/fieldMode'

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8')

function fakeStorage(init: Record<string, string> = {}) {
  const m = { ...init }
  return { getItem: (k: string) => m[k] ?? null, setItem: (k: string, v: string) => { m[k] = v }, m }
}

describe('Mode terrain (L6)', () => {
  it('une seule clé, lue et écrite par le même code', () => {
    const s = fakeStorage()
    expect(readFieldMode(s)).toBe(false)
    writeFieldMode(true, s); expect(s.m[FIELD_MODE_KEY]).toBe('1'); expect(readFieldMode(s)).toBe(true)
    writeFieldMode(false, s); expect(readFieldMode(s)).toBe(false)
  })

  it('stockage indisponible : pas d\'erreur', () => {
    const broken = { getItem: () => { throw new Error('x') }, setItem: () => { throw new Error('x') } }
    expect(readFieldMode(broken)).toBe(false)
    expect(() => writeFieldMode(true, broken)).not.toThrow()
  })

  it('l\'accueil lit la même clé et a son bouton ; les pages ont le leur dans « Outils »', () => {
    expect(read('assets/loop/loop.js')).toContain(`localStorage.getItem('${FIELD_MODE_KEY}')`)
    expect(read('assets/loop/loop.html')).toContain('id="tgField"')
    expect(read('components/navigation/ToolsList.vue')).toContain('Mode terrain')
  })

  it('CSS : couleurs par les jetons, aucune couleur brute dans le bloc Mode terrain', () => {
    const css = read('assets/css/main.css')
    const block = css.slice(css.indexOf('Mode terrain (lot L6'))
    expect(block).toContain('html.field-mode')
    expect(block).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(/)
  })
})
