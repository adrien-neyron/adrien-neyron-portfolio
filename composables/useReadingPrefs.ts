import { DEFAULT_READING, TEXT_SIZES, readReading, readingClasses, writeReading, type ReadingPrefs } from "~/utils/readingPrefs";

/** Préférences de lecture : état partagé + application sur <html> (voir utils/readingPrefs.ts). */
export const useReadingPrefs = () => {
  const prefs = useState<ReadingPrefs>("reading-prefs", () => ({ ...DEFAULT_READING }));

  function apply(p: ReadingPrefs) {
    prefs.value = p;
    if (!import.meta.client) return;
    const cl = document.documentElement.classList;
    ["rd-text-1", "rd-text-2", "rd-spacing"].forEach((c) => cl.remove(c));
    readingClasses(p).forEach((c) => cl.add(c));
  }
  function set(p: ReadingPrefs) { apply(p); if (import.meta.client) writeReading(p); }
  function cycleSize() { set({ ...prefs.value, size: ((prefs.value.size + 1) % 3) as ReadingPrefs["size"] }); }
  function toggleSpacing() { set({ ...prefs.value, spacing: !prefs.value.spacing }); }
  function restore() { if (import.meta.client) apply(readReading()); }
  const sizeLabel = computed(() => `${TEXT_SIZES[prefs.value.size]} %`.replace(".", ","));

  return { prefs, sizeLabel, set, cycleSize, toggleSpacing, restore };
};
