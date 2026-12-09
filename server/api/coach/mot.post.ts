import { construire, duree, lireEvenement, lireReponses, DISTANCES } from "~/utils/coach";

/**
 * « Mot du coach » rédigé par Claude. Le plan est recalculé ici : rien de ce que le navigateur
 * affirme n'est repris, et aucun texte libre du visiteur n'atteint le modèle.
 * Un arrêt (urgence, mineur, douleur) ne déclenche jamais d'appel.
 * Variable : ANTHROPIC_API_KEY. Le plafond de dépense se règle dans la console Anthropic ;
 * les limites ci-dessous sont « au mieux » (mémoire de l'instance serverless).
 */
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60_000, MAX_HITS = 5, MAX_PAR_JOUR = 100;
let jour = "", total = 0;

const CONSIGNES = `Tu es le coach d'un démonstrateur de course à pied pour adultes. Le plan est déjà décidé par des règles.
Rédige en français, en vouvoyant, 90 mots au plus, sans titre ni liste : explique le sens de cette semaine, puis pose une seule question utile pour la suivante.
Ne modifie ni durées ni séances. Aucun conseil médical, nutritionnel ou de promesse de performance. N'invente aucune donnée sur la personne.`;

export default defineEventHandler(async (event) => {
  const body = (await readBody(event).catch(() => null)) ?? {};
  const reponses = lireReponses(body.reponses);
  if (!reponses) throw createError({ statusCode: 400, statusMessage: "Reponses invalides" });
  const plan = construire(reponses, lireEvenement(body.evenement));
  if (plan.type === "arret") throw createError({ statusCode: 422, statusMessage: "Aucun avis dans cette situation" });

  const cle = process.env.ANTHROPIC_API_KEY;
  if (!cle) throw createError({ statusCode: 503, statusMessage: "Coach IA non active" });

  const ip = getRequestIP(event, { xForwardedFor: true }) ?? "inconnue";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  const aujourdhui = new Date(now).toISOString().slice(0, 10);
  if (aujourdhui !== jour) { jour = aujourdhui; total = 0; }
  if (recent.length >= MAX_HITS || total >= MAX_PAR_JOUR) throw createError({ statusCode: 429, statusMessage: "Limite atteinte" });
  recent.push(now); hits.set(ip, recent); total++;

  const resume = [
    `Objectif : ${DISTANCES.find((d) => d.value === reponses.distance)!.label} dans ${reponses.semaines} semaines.`,
    plan.jalon ?? "",
    ...plan.jours.map((j) => `${j.jour} : ${j.titre}${j.minutes ? `, ${duree(j.minutes)}` : ""}`),
    ...plan.explications,
  ].filter(Boolean).join("\n");

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": cle, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 1024, system: CONSIGNES, messages: [{ role: "user", content: resume }] }),
    signal: AbortSignal.timeout(20_000),
  }).catch(() => null);
  if (!res?.ok) {
    console.error("[coach] Anthropic", res?.status ?? "injoignable");
    throw createError({ statusCode: 502, statusMessage: "Le coach IA ne repond pas" });
  }
  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  const texte = (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text).join("").trim();
  if (!texte) throw createError({ statusCode: 502, statusMessage: "Reponse vide" });
  return { texte };
});
