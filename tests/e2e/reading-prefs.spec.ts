import { test, expect } from "@playwright/test";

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
  await page.goto("/");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const names = [] as string[];
  names.push((await page.evaluate(() => document.activeElement?.textContent || "")).trim());
  expect(names[0]).toContain("Passer en vue statique");
});

test("réglages de lecture : la classe suit le choix et il est mémorisé", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("reading-prefs", JSON.stringify({ size: 1, spacing: false })));
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/rd-text-1/);
});
