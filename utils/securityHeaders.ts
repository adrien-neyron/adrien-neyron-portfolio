/**
 * En-têtes de sécurité du site (L9, 25/11/2026). Appliqués à toutes les routes en production par `routeRules`
 * dans nuxt.config.ts ; docs/securite.md explique chaque directive et comment la faire évoluer.
 *
 * script-src garde 'unsafe-inline' : Nuxt injecte son état de page (`window.__NUXT__`) et le script
 * de lecture du mode jour / nuit directement dans le HTML. Passer à des nonces demande le module
 * `nuxt-security` : voir la feuille de route de docs/securite.md.
 */
export function buildCsp(auth0Domain = ""): string {
  const auth0 = /^[a-z0-9.-]+$/i.test(auth0Domain) ? `https://${auth0Domain}` : "";
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'"],
    "style-src": ["'self'", "'unsafe-inline'"],
    // photos d'ambiance (Unsplash) et fichiers téléversés depuis /admin (Vercel Blob)
    "img-src": ["'self'", "data:", "blob:", "https://images.unsplash.com", "https://*.public.blob.vercel-storage.com"],
    "font-src": ["'self'", "data:"],
    "media-src": ["'self'", "blob:", "data:"],
    "connect-src": ["'self'", "blob:", ...(auth0 ? [auth0] : [])],
    "frame-src": auth0 ? [auth0] : ["'none'"],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  return Object.entries(directives).map(([k, v]) => `${k} ${v.join(" ")}`).join("; ");
}

export function buildSecurityHeaders(auth0Domain = ""): Record<string, string> {
  return {
    "Content-Security-Policy": buildCsp(auth0Domain),
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
    // same-origin-allow-popups : une connexion Auth0 en fenêtre séparée reste possible
    "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
    "Strict-Transport-Security": "max-age=31536000",
  };
}
