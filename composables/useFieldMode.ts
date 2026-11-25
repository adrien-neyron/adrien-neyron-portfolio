import { FIELD_MODE_CLASS, readFieldMode, writeFieldMode } from "~/utils/fieldMode";

/**
 * Mode terrain : état partagé + application. `set(true)` met la scène en pause et coupe le son ; `set(false)` rend la scène
 * (le son reste coupé : il l'est par défaut et ne se lance jamais sans action du visiteur).
 */
export const useFieldMode = () => {
  const enabled = useState("field-mode", () => false);
  const { isPaused } = useSceneState();
  const { isMuted } = useBackgroundAudio();

  function apply(on: boolean) {
    enabled.value = on;
    if (import.meta.client) document.documentElement.classList.toggle(FIELD_MODE_CLASS, on);
    if (on) { isPaused.value = true; isMuted.value = true; } else { isPaused.value = false; }
  }
  function set(on: boolean) { apply(on); if (import.meta.client) writeFieldMode(on); }
  function toggle() { set(!enabled.value); }
  function restore() { if (import.meta.client && readFieldMode()) apply(true); }

  return { enabled, set, toggle, restore };
};
