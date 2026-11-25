/**
 * Lecture publique tolérante : si la base est absente, en pause ou en erreur, la route répond avec une
 * valeur vide (200) plutôt qu'un 500. Les stores Pinia retombent alors sur leurs données statiques (data/*.ts),
 * comme `GET /api/loop-content` le fait déjà. L'erreur reste visible dans les journaux du serveur, et la
 * réponse de repli n'est jamais mise en cache (l'appelant pose `Cache-Control: no-store` quand `failed`).
 * Réservé aux routes publiques en lecture seule ; les routes d'admin et d'écriture gardent leurs erreurs.
 */
export async function readOrFallback<T, F>(
  read: () => Promise<T>,
  fallback: F,
): Promise<{ data: T; failed: false } | { data: F; failed: true }> {
  try {
    return { data: await read(), failed: false }
  } catch (err) {
    console.warn("[api] lecture publique impossible, réponse de repli :", err instanceof Error ? err.message : err)
    return { data: fallback, failed: true }
  }
}
