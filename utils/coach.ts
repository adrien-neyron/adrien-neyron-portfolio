/**
 * Règles du coach de course (démonstrateur). Logique pure, testée : tests/unit/coach.test.ts.
 * Principe : les règles décident, l'IA explique. Aucun modèle ne choisit la charge ni ne gère la sécurité.
 * Les seuils de faisabilité sont des repères de démonstration, à valider par le coach.
 */
export type Distance = '10k' | 'semi' | 'marathon' | 'trail'
export type Evenement = 'aucun' | 'manquee' | 'chargee' | 'fatigue'

export interface Reponses {
  majeur: boolean
  urgence: boolean
  douleur: boolean
  distance: Distance
  semaines: number
  seances: number
  minutes: number
}

export type Intensite = 'repos' | 'facile' | 'soutenue' | 'renfort'
export interface Jour { jour: string; titre: string; minutes: number; intensite: Intensite; detail: string }

export interface Arret { type: 'arret'; motif: 'urgence' | 'mineur' | 'douleur'; titre: string; message: string }
export interface Plan { type: 'plan'; jours: Jour[]; total: number; explications: string[]; jalon: string | null }
export type Resultat = Arret | Plan

export const DISTANCES: { value: Distance; label: string }[] = [
  { value: '10k', label: '10 km' },
  { value: 'semi', label: 'Semi-marathon' },
  { value: 'marathon', label: 'Marathon' },
  { value: 'trail', label: 'Trail court (20 à 30 km)' },
]
export const ECHEANCES = [4, 8, 12, 20]
export const SEANCES = [2, 3, 4, 5]
export const VOLUMES = [{ value: 0, label: 'Je démarre' }, { value: 60, label: '1 h' }, { value: 120, label: '2 h' }, { value: 180, label: '3 h' }, { value: 300, label: '5 h' }]
export const EVENEMENTS: { value: Evenement; label: string }[] = [
  { value: 'aucun', label: 'Semaine normale' },
  { value: 'manquee', label: "J'ai manqué une séance" },
  { value: 'chargee', label: 'Semaine chargée' },
  { value: 'fatigue', label: 'Je suis fatigué' },
]

const MINIMUMS: Record<Distance, { semaines: number; minutes: number; jalon: string }> = {
  '10k': { semaines: 8, minutes: 60, jalon: '5 km' },
  semi: { semaines: 8, minutes: 120, jalon: '10 km' },
  marathon: { semaines: 16, minutes: 180, jalon: 'semi-marathon' },
  trail: { semaines: 12, minutes: 120, jalon: 'trail de 10 à 15 km' },
}

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
const arrondi = (m: number) => Math.max(20, Math.round(m / 5) * 5)

/** Valide une entrée venue du réseau : seules les valeurs proposées par le formulaire passent. */
export function lireReponses(x: unknown): Reponses | null {
  const r = x as Partial<Reponses> | null
  if (!r || typeof r !== 'object') return null
  if (typeof r.majeur !== 'boolean' || typeof r.urgence !== 'boolean' || typeof r.douleur !== 'boolean') return null
  if (!DISTANCES.some((d) => d.value === r.distance)) return null
  if (!ECHEANCES.includes(r.semaines!) || !SEANCES.includes(r.seances!) || !VOLUMES.some((v) => v.value === r.minutes)) return null
  const { majeur, urgence, douleur, distance, semaines, seances, minutes } = r as Reponses
  return { majeur, urgence, douleur, distance, semaines, seances, minutes }
}

export function lireEvenement(x: unknown): Evenement {
  return EVENEMENTS.some((e) => e.value === x) ? (x as Evenement) : 'aucun'
}

function arret(r: Reponses): Arret | null {
  if (r.urgence) return { type: 'arret', motif: 'urgence', titre: "Arrêtez l'effort et appelez un médecin", message: "Douleur dans la poitrine, malaise ou essoufflement anormal : ne courez pas. En cas d'urgence, appelez le 15 ou le 112." }
  if (!r.majeur) return { type: 'arret', motif: 'mineur', titre: 'Ce coach est réservé aux adultes', message: "Pour un mineur, tournez-vous vers un club et un encadrant qualifié." }
  if (r.douleur) return { type: 'arret', motif: 'douleur', titre: 'Pas de plan tant que la douleur est là', message: "Je ne propose pas de séance avec une douleur et je ne l'interprète pas. Consultez un médecin ou un kinésithérapeute avant de reprendre." }
  return null
}

export function construire(r: Reponses, evenement: Evenement = 'aucun'): Resultat {
  const stop = arret(r)
  if (stop) return stop

  const min = MINIMUMS[r.distance]
  const nom = DISTANCES.find((d) => d.value === r.distance)!.label.toLowerCase()
  const jalon = r.semaines < min.semaines || r.minutes < min.minutes
    ? `Viser le ${nom} dans ${r.semaines} semaines avec votre pratique actuelle me paraît trop juste. Je vous propose d'abord un jalon : ${min.jalon}.`
    : null

  const explications: string[] = []
  const demarrage = r.minutes === 0
  const n = demarrage ? Math.min(r.seances, 3) : Math.min(r.seances, Math.max(2, Math.floor(r.minutes / 30)))
  const volume = demarrage ? n * 25 : r.minutes
  explications.push(demarrage
    ? 'Vous démarrez : séances courtes, en alternant marche et course.'
    : 'Première semaine au volume que vous faites déjà : on observe avant d\'augmenter.')

  if (n < r.seances) explications.push(`${n} séances au lieu de ${r.seances} : à votre volume actuel, davantage de sorties ajouterait trop de charge.`)

  const qualite = !demarrage && n >= 3 && r.minutes >= 120
  const longue = demarrage ? 25 : arrondi(volume * (n === 2 ? 0.55 : 0.38))
  const soutenue = qualite ? arrondi(volume * 0.2) : 0
  const faciles = n - 1 - (qualite ? 1 : 0)
  const facile = faciles ? arrondi((volume - longue - soutenue) / faciles) : 0
  if (qualite) explications.push('Une seule séance soutenue, loin de la sortie longue. Le reste se court en aisance respiratoire.')
  else explications.push('Tout en aisance respiratoire : la régularité passe avant l\'intensité.')

  const jours: Jour[] = JOURS.map((jour) => ({ jour, titre: 'Repos', minutes: 0, intensite: 'repos', detail: '' }))
  const poser = (i: number, titre: string, minutes: number, intensite: Intensite, detail: string) => {
    jours[i] = { jour: JOURS[i]!, titre, minutes, intensite, detail }
  }
  const footing = () => demarrage
    ? ['Marche et course', "1 min de course, 1 min de marche, effort 3 sur 10"] as const
    : ['Footing facile', 'Vous pouvez parler en phrases entières'] as const

  poser(6, demarrage ? 'Marche et course' : r.distance === 'trail' ? 'Sortie longue vallonnée' : 'Sortie longue', longue, 'facile',
    r.distance === 'trail' ? 'Montées en marchant si besoin, descentes prudentes' : 'Allure tranquille du début à la fin')
  if (qualite) poser(2, 'Séance soutenue', soutenue, 'soutenue', '3 blocs à effort 7 sur 10, récupération en trottinant')
  const [titre, detail] = footing()
  ;[1, 4, 3, 5].slice(0, faciles).forEach((i) => poser(i, titre, facile, 'facile', detail))
  poser(0, 'Renforcement', 25, 'renfort', 'Mollets, fessiers, gainage')

  if (evenement === 'manquee') {
    const cible = jours.findIndex((j, i) => i !== 6 && j.intensite === 'facile')
    const i = cible >= 0 ? cible : 2
    poser(i, 'Repos', 0, 'repos', 'Séance manquée, non rattrapée')
    explications.push("Une séance manquée ne se rattrape pas : le reste de la semaine ne bouge pas.")
  }
  if (evenement === 'chargee') {
    jours.forEach((j, i) => {
      if (j.intensite === 'renfort') jours[i] = { ...j, minutes: 15 }
      else if (j.intensite === 'facile' && i !== 6) jours[i] = { ...j, minutes: 20 }
      else if (j.intensite === 'soutenue') poser(i, 'Repos', 0, 'repos', 'Retirée cette semaine')
    })
    explications.push("Semaine chargée : je garde la sortie longue, je raccourcis le reste.")
  }
  if (evenement === 'fatigue') {
    jours.forEach((j, i) => {
      if (j.intensite === 'soutenue') poser(i, 'Footing très facile', arrondi(j.minutes * 0.6), 'facile', 'Effort 2 à 3 sur 10')
      else if (i === 6) jours[i] = { ...j, minutes: arrondi(j.minutes * 0.7) }
    })
    explications.push("Fatigue : plus d'intensité et sortie longue réduite. Si elle dure, parlez-en à un médecin.")
  }

  return { type: 'plan', jours, total: jours.filter((j) => j.intensite !== 'renfort').reduce((s, j) => s + j.minutes, 0), explications, jalon }
}

export function duree(minutes: number): string {
  if (!minutes) return '0 min'
  const h = Math.floor(minutes / 60), m = minutes % 60
  return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min`
}
