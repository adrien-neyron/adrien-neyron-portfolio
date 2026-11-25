import { describe, it, expect } from "vitest";
import { buildCsp, buildSecurityHeaders } from "~/utils/securityHeaders";

describe("en-têtes de sécurité", () => {
  it("n'autorise aucun domaine tiers de script et interdit l'intégration du site", () => {
    const csp = buildCsp("exemple.eu.auth0.com");
    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
    expect(csp).not.toMatch(/script-src[^;]*https:/);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
  });

  it("ouvre Auth0 en connexion et en cadre seulement quand le domaine est valide", () => {
    expect(buildCsp("exemple.eu.auth0.com")).toContain("connect-src 'self' blob: https://exemple.eu.auth0.com");
    expect(buildCsp("exemple.eu.auth0.com")).toContain("frame-src https://exemple.eu.auth0.com");
    expect(buildCsp("")).toContain("frame-src 'none'");
    expect(buildCsp("x.com; script-src *")).not.toContain("script-src *");
  });

  it("autorise les images Unsplash et Vercel Blob, utilisées par les fiches", () => {
    const csp = buildCsp();
    expect(csp).toContain("https://images.unsplash.com");
    expect(csp).toContain("https://*.public.blob.vercel-storage.com");
  });

  it("pose les en-têtes complémentaires", () => {
    const h = buildSecurityHeaders();
    expect(h["X-Content-Type-Options"]).toBe("nosniff");
    expect(h["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["Permissions-Policy"]).toContain("camera=()");
    expect(h["Strict-Transport-Security"]).toMatch(/max-age=\d+/);
  });
});
