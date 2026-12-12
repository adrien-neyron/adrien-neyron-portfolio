import { describe, it, expect } from "vitest";
import { parseReading, readingClasses, writeReading, readReading, READING_KEY } from "../../utils/readingPrefs";

describe("readingPrefs", () => {
  it("valeurs par défaut si vide ou invalide", () => {
    expect(parseReading(null)).toEqual({ size: 0, spacing: false });
    expect(parseReading("pas du json")).toEqual({ size: 0, spacing: false });
    expect(parseReading('{"size":9,"spacing":"oui"}')).toEqual({ size: 0, spacing: false });
  });
  it("relit ce qui a été écrit", () => {
    const store: Record<string, string> = {};
    const st = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } };
    writeReading({ size: 2, spacing: true }, st);
    expect(JSON.parse(store[READING_KEY])).toEqual({ size: 2, spacing: true });
    expect(readReading(st)).toEqual({ size: 2, spacing: true });
  });
  it("classes sur <html>", () => {
    expect(readingClasses({ size: 0, spacing: false })).toEqual([]);
    expect(readingClasses({ size: 1, spacing: true })).toEqual(["rd-text-1", "rd-spacing"]);
    expect(readingClasses({ size: 2, spacing: false })).toEqual(["rd-text-2"]);
  });
});
