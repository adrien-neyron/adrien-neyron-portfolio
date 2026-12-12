/**
 * Préférences de lecture (audit Awwwards du 09/12/2026, signature « Régler la cordée », version minimale) : taille du texte
 * (100 / 112,5 / 125 %) et espacement du texte du WCAG 1.4.12 (interligne 1,5, lettres 0,12 em, mots 0,16 em, paragraphes 2 em).
 * Une seule clé `localStorage['reading-prefs']` (JSON), partagée entre l'accueil (assets/loop/loop.js, qui la lit directement)
 * et les pages (composable useReadingPrefs). Effet : classes sur <html>, `rd-text-1` / `rd-text-2` et `rd-spacing`
 * (assets/css/type.css). Jamais nécessaire à l'accessibilité de base : le site reste lisible sans.
 */
export const READING_KEY = "reading-prefs";
export const TEXT_SIZES = [100, 112.5, 125] as const;

export interface ReadingPrefs { size: 0 | 1 | 2; spacing: boolean }
export const DEFAULT_READING: ReadingPrefs = { size: 0, spacing: false };

export function parseReading(raw: string | null | undefined): ReadingPrefs {
  try {
    const v = JSON.parse(raw ?? "") as Partial<ReadingPrefs> | null;
    const size = v?.size === 1 || v?.size === 2 ? v.size : 0;
    return { size, spacing: v?.spacing === true };
  } catch { return { ...DEFAULT_READING }; }
}

export function readReading(storage?: Pick<Storage, "getItem">): ReadingPrefs {
  try { return parseReading((storage ?? localStorage).getItem(READING_KEY)); } catch { return { ...DEFAULT_READING }; }
}

export function writeReading(p: ReadingPrefs, storage?: Pick<Storage, "setItem">): void {
  try { (storage ?? localStorage).setItem(READING_KEY, JSON.stringify(p)); } catch { /* stockage indisponible : vaut pour la visite */ }
}

/** Classes à poser sur <html> pour ces préférences. */
export function readingClasses(p: ReadingPrefs): string[] {
  return [p.size === 1 ? "rd-text-1" : "", p.size === 2 ? "rd-text-2" : "", p.spacing ? "rd-spacing" : ""].filter(Boolean);
}
