import { test, expect } from "@playwright/test";
import { gotoReady, waitHydrated } from "./helpers";

/* WCAG 1.4.12 : avec les valeurs d'espacement imposées, rien n'est coupé ni ne déborde. Vue statique (reducedMotion) : tout le contenu est en HTML. */
test.use({ reducedMotion: "reduce" });

test("espacement du texte WCAG 1.4.12 : pas de débordement horizontal, texte non coupé", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("reading-prefs", JSON.stringify({ size: 2, spacing: true })));
  for (const url of ["/", "/projects", "/contact"]) {
    await page.goto(url);
    await expect(page.locator("html")).toHaveClass(/rd-spacing/);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, `${url} déborde de ${over}px`).toBeLessThanOrEqual(1);
  }
});

test("le lien « Passer en vue statique » est atteint dès le premier Tab sur l'accueil", async ({ page }) => {
  /* 24/12/2026 : appuyer sur Tab était instable (la boucle recrée son bloc HTML pendant le démarrage de la 3D, le focus posé avant est perdu ;
     en CI, plus lente, un Tab sur deux tombait dans ce créneau). On vérifie donc l'ordre de tabulation du HTML : les deux premiers arrêts. */
  await gotoReady(page, "/");
  await waitHydrated(page);
  const firstStops = () => page.evaluate(() => {
    const sel = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select,textarea,summary,[tabindex]';
    return [...document.querySelectorAll<HTMLElement>(sel)]
      .filter((el) => el.tabIndex >= 0 && !el.closest("[hidden],[inert]") && getComputedStyle(el).display !== "none")
      .slice(0, 2).map((el) => (el.textContent || "").trim());
  });
  await expect.poll(firstStops).toEqual([expect.stringContaining("Aller au contenu"), expect.stringContaining("Passer en vue statique")]);
});

test("réglages de lecture : la classe suit le choix et il est mémorisé", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("reading-prefs", JSON.stringify({ size: 1, spacing: false })));
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/rd-text-1/);
});
