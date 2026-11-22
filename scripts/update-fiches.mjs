/**
 * Met à jour dans MongoDB les trois textes des fiches projet (problème, action, résultat) validés le 22/11/2026
 * (lot L5, voir docs/brouillon-fiches-projets.md), et retire le chiffre « 7 langues » de Click2SellSite.
 * Les textes viennent de scripts/fiches-textes.json (extraits de data/projects.ts).
 *
 * Sûr par défaut : SIMULATION, rien n'est écrit. Seuls `challenge`, `solution`, `result` (et le chiffre « langues » de `stats`)
 * sont touchés, par slug ; aucun projet n'est créé, aucun autre champ n'est modifié.
 *
 * Usage :
 *   node --env-file=.env scripts/update-fiches.mjs           # simulation : affiche ce qui changerait
 *   node --env-file=.env scripts/update-fiches.mjs --apply   # écrit pour de vrai
 */
import mongoose from "mongoose";
import { readFileSync } from "node:fs";

const apply = process.argv.includes("--apply");
const uri = process.env.MONGODB_URI;
if (!uri) { console.error("❌  MONGODB_URI manquant (.env)"); process.exit(1); }

const textes = JSON.parse(readFileSync(new URL("./fiches-textes.json", import.meta.url), "utf8"));
const FIELDS = ["challenge", "solution", "result"];
const cut = (t, n = 90) => (t ? String(t).replace(/\s+/g, " ").slice(0, n) + (String(t).length > n ? "…" : "") : "(vide)");

await mongoose.connect(uri);
const col = mongoose.connection.collection("projects");
console.log(apply ? "ÉCRITURE réelle\n" : "SIMULATION (ajouter --apply pour écrire)\n");

let changed = 0;
for (const [slug, next] of Object.entries(textes)) {
  const doc = await col.findOne({ slug });
  if (!doc) { console.log(`— ${slug} : absent de la base (rien à faire ; l'app utilise le texte du code)\n`); continue; }
  const set = {};
  for (const f of FIELDS) if ((doc[f] ?? "") !== next[f]) set[f] = next[f];
  const stats = Array.isArray(doc.stats) ? doc.stats : [];
  const keptStats = stats.filter((s) => !/^langues pour/i.test(String(s?.label ?? "")));
  const statsChanged = keptStats.length !== stats.length;
  if (statsChanged) set.stats = keptStats;
  const keys = Object.keys(set);
  if (!keys.length) { console.log(`= ${slug} : déjà à jour\n`); continue; }
  console.log(`✎ ${slug} : ${keys.join(", ")}`);
  for (const f of FIELDS) if (set[f] !== undefined) console.log(`   ${f}\n     avant : ${cut(doc[f])}\n     après : ${cut(set[f])}`);
  if (statsChanged) console.log(`   stats : « langues… » retiré (${stats.length} → ${keptStats.length})`);
  console.log();
  if (apply) { await col.updateOne({ slug }, { $set: { ...set, updated_at: new Date() } }); changed++; }
}
console.log(apply ? `Terminé : ${changed} projet(s) mis à jour.` : "Simulation terminée : rien n'a été écrit.");
await mongoose.disconnect();
