// Après la mise en ligne seulement : réveille les téléphones abonnés aux nouvelles maisons, une seule fois, et seulement s'il y a du nouveau.
// node moteur/reveil.mjs <heure de départ du passage, en millisecondes>
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
export const aAnnoncer = (d, depuis) => d.maisons.filter(m => m.t >= depuis);
export async function reveiller({ d, depuis, site, canal, facteur = 'https://facteur.test/', aller = fetch, dormir = ms => new Promise(f => setTimeout(f, ms)) }) {
  const L = aAnnoncer(d, depuis); if (!L.length) return 'rien de nouveau';
  let vu = false; for (let n = 0; n < 20 && !vu; n++) { try { vu = (await (await aller(`${site}data/dernieres.json?${Date.now()}`)).json()).maj >= d.maj; } catch { } if (!vu) await dormir(15000); }
  if (!vu) return 'site pas encore à jour, aucun signal envoyé';
  const r = await aller(facteur, { method: 'POST', body: JSON.stringify({ topic: canal, message: 'maj' }) }); return r.ok ? `signal envoyé pour ${L.length} maison(s)` : `signal refusé (${r.status})`;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const A = fs.readFileSync('site/alertes.js', 'utf8'), canal = A.match(/NOUVELLES = '([^']+)'/)[1], facteur = A.match(/FACTEUR = '([^']+)'/)[1];
  console.log(await reveiller({ d: JSON.parse(fs.readFileSync('site/data/dernieres.json')), depuis: +process.argv[2], site: process.env.SITE_URL, canal, facteur }).catch(e => 'signal non envoyé : ' + e.message));
}
