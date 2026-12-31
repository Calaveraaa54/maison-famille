// Alertes gratuites et sans compte, par ntfy.sh. Le nom du canal reste secret (variable NTFY_CANAL).
import { readFile } from 'node:fs/promises';
import { attendre } from './reseau.mjs';
export async function alerter(L, B, premier, jour, elargi = false) { // zone élargie : les maisons déjà connues entrent sans faire sonner les téléphones
  B.alertes ??= {}; const canal = process.env.NTFY_CANAL, site = process.env.SITE_URL || '';
  const envoi = async (titre, message, clic, image) => { if (!canal) return false; try { const r = await fetch('https://ntfy.sh/', { method: 'POST', body: JSON.stringify({ topic: canal, title: titre, message, ...(clic ? { click: clic } : {}), ...(image ? { attach: image } : {}), tags: ['house_with_garden'] }), signal: AbortSignal.timeout(20000) }); await attendre(1000); return r.ok; } catch { return false; } };
  const euro = n => n.toLocaleString('fr-FR') + ' €';
  let n = 0;
  for (const a of L.filter(a => a.avis === 'pepite' || (a.avis === 'etudier' && a.note >= 72))) {
    const cle = a.id, dejaPrix = B.alertes[cle]; if (dejaPrix && a.couts.prix >= dejaPrix * .97) continue;
    if (premier || elargi) { B.alertes[cle] = a.couts.prix; continue; }
    if (n >= 8) break;
    const ok = await envoi(dejaPrix ? `Baisse de prix à ${a.commune}` : `Nouvelle maison à ${a.commune} : ${a.note}/100`, `${euro(a.couts.prix)}${a.faits.surface ? ' · ' + a.faits.surface + ' m²' : ''}${a.faits.terrain ? ' · terrain ' + a.faits.terrain.toLocaleString('fr-FR') + ' m²' : ''}\n${a.conseils.plus.slice(0, 2).join(' ')}`, site ? `${site}#m=${a.id}` : a.liens[0].url, a.photos[0]);
    if (ok) { B.alertes[cle] = a.couts.prix; n++; }
  }
  if (premier) await envoi('La veille maison est en route', `${L.filter(a => a.avis === 'pepite').length} pépites et ${L.filter(a => a.avis === 'etudier').length} maisons à étudier dès le départ.`, site);
  // Activité de la famille : seulement des nombres, jamais les messages ni les prénoms.
  const code = process.env.FAMILLE_CODE, base = code && await readFile(new URL('../site/famille.json', import.meta.url), 'utf8').then(t => JSON.parse(t).base).catch(() => '');
  if (base) try {
    const debut = Date.now(), lu = B.familleT || debut, compter = async k => { const r = await fetch(`${base.replace(/\/$/, '')}/familles/${code}/direct/${k}.json`, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error('base ' + r.status); return Object.values(await r.json() || {}).filter(x => { try { return (typeof x === 'string' ? JSON.parse(x) : x).t > lu; } catch { return false; } }).length; };
    const [idees, offres, msgs] = [await compter('idees'), await compter('offres'), await compter('msgs')], s = (k, un, pl) => k ? `${k} ${k > 1 ? pl : un}` : '';
    const t = [s(idees, 'nouvelle idée', 'nouvelles idées'), s(offres, 'maison proposée', 'maisons proposées'), s(msgs, 'nouveau message', 'nouveaux messages')].filter(Boolean).join(', ');
    if (!t || await envoi('Du nouveau dans la famille', t, site)) B.familleT = debut;
  } catch { console.log('Espace famille injoignable'); }
  const ko = Object.values(B.sante).filter(s => s.echecs >= 6 && s.echecs % 14 === 6); if (ko.length) await envoi('Une source ne répond plus', ko.map(s => s.nom).join(', '), site);
  console.log(canal ? `Alertes envoyées : ${n}` : 'Alertes : canal non configuré');
}
