/**
 * « Mode terrain » (lot L6, 23/11/2026) : un seul réglage de lisibilité renforcée, partagé entre l'accueil et les pages.
 * Clé unique `localStorage['field-mode']` (« 1 » = actif), comme `color-mode` et `asc-static`. Effets : classe `field-mode` sur <html>
 * (texte agrandi, contrastes renforcés, focus épais, cibles 48 px, aucun mouvement ni flou), scène 3D en pause, son coupé,
 * et sur l'accueil la vue statique. Il n'est jamais nécessaire à l'accessibilité de base : le site reste conforme sans lui.
 */
export const FIELD_MODE_KEY = "field-mode";
export const FIELD_MODE_CLASS = "field-mode";

export function readFieldMode(storage?: Pick<Storage, "getItem">): boolean {
  try { return (storage ?? localStorage).getItem(FIELD_MODE_KEY) === "1"; } catch { return false; }
}

export function writeFieldMode(on: boolean, storage?: Pick<Storage, "setItem">): void {
  try { (storage ?? localStorage).setItem(FIELD_MODE_KEY, on ? "1" : "0"); } catch { /* stockage indisponible : le réglage vaut pour la visite */ }
}
