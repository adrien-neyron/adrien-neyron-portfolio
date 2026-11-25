import { describe, it, expect, vi, afterEach } from "vitest";
import { readOrFallback } from "../../server/utils/publicRead";

describe("readOrFallback : lecture publique tolérante", () => {
  afterEach(() => vi.restoreAllMocks());

  it("renvoie les données lues quand la base répond", async () => {
    const r = await readOrFallback(async () => [{ id: 1 }], []);
    expect(r).toEqual({ data: [{ id: 1 }], failed: false });
  });

  it("une valeur vide lue est une réponse normale (pas un échec)", async () => {
    const r = await readOrFallback(async () => [], [{ id: "repli" }]);
    expect(r).toEqual({ data: [], failed: false });
  });

  it("base indisponible : valeur de repli, échec signalé, erreur écrite dans les journaux", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = await readOrFallback(async () => { throw new Error("MONGODB_URI manquante"); }, null);
    expect(r).toEqual({ data: null, failed: true });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][1])).toContain("MONGODB_URI manquante");
  });
});
