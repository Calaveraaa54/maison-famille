// Données publiques gratuites : communes, ventes réelles (DVF), temps de route (IGN), risques (Géorisques).
import fs from 'node:fs'; import zlib from 'node:zlib';
import { json, attendre, UA } from './reseau.mjs'; import { sansAccent } from '../site/analyse.mjs';
const lire = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const age = f => { try { return (Date.now() - fs.statSync(f).mtimeMs) / 864e5; } catch { return 1e9; } };
const plat = s => ' ' + sansAccent(s).replace(/\bste?\b/g, m => m === 'st' ? 'saint' : 'sainte').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
export const km = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return 6371 * Math.hypot(x, y); };

// Le code postal écrit à la fin du titre fait foi. Hors de nos départements, la maison n'est pas publiée : elle serait placée au mauvais endroit.
export function vraiLieu(titre, insee, com) { const cp = String(titre || '').match(/\((\d{5})\)\s*$/)?.[1]; if (!cp) return insee; const L = com.liste.filter(x => x.cp.includes(cp)); if (!L.length) return com.liste.some(x => x.dep === cp.slice(0, 2)) ? insee : null; if (L.some(x => x.insee === insee)) return insee; const t = plat(titre); return L.find(x => t.includes(x.k))?.insee ?? insee; }

export async function chargerCommunes(deps) {
  const f = 'donnees/communes.json'; let c = lire(f, []);
  if (!deps.every(d => c.some(x => x.dep === d))) {
    c = []; for (const d of deps) for (const x of await json(`https://geo.api.gouv.fr/departements/${d}/communes?fields=nom,code,codesPostaux,centre,population`)) c.push({ nom: x.nom, insee: x.code, cp: x.codesPostaux, dep: d, lat: +x.centre.coordinates[1].toFixed(4), lon: +x.centre.coordinates[0].toFixed(4), pop: x.population || 0 });
    fs.writeFileSync(f, JSON.stringify(c));
  }
  c.forEach(x => x.k = plat(x.nom)); const tri = [...c].sort((a, b) => b.k.length - a.k.length);
  return { liste: c, parInsee: new Map(c.map(x => [x.insee, x])), trouver(textes, depProbable) {
    const T = textes.filter(Boolean).map(plat);
    for (const t of T) { const exact = tri.filter(x => x.k === t); if (exact.length) return exact.find(x => x.dep === depProbable) || exact[0]; const cp = [...t.matchAll(/ (\d{5}) /g)].map(m => m[1]); for (const p of cp) { const l = tri.filter(x => x.cp.includes(p)); if (l.length) return l.find(x => T.some(u => u.includes(x.k))) || l.sort((a, b) => b.pop - a.pop)[0]; } const l = tri.filter(x => x.k.length > 5 && t.includes(x.k)); if (l.length) return l.find(x => x.dep === depProbable && x.k.length === l[0].k.length) || (depProbable && l.find(x => x.dep === depProbable)) || l[0]; }
    return null;
  } };
}

// Ventes publiées par l'État (DVF). Une ligne : latitude, longitude, prix, surface, terrain, date, commune, pièces. Ni rue ni numéro : la vie privée des acheteurs est respectée.
export function lireVentes(csv) {
  const L = csv.split('\n'), H = L[0].trim().split(','), I = n => H.indexOf(n), M = new Map(), out = [];
  const [iM, iN, iV, iT, iS, iTe, iLo, iLa, iPa, iD, iC, iP] = ['id_mutation', 'nature_mutation', 'valeur_fonciere', 'type_local', 'surface_reelle_bati', 'surface_terrain', 'longitude', 'latitude', 'id_parcelle', 'date_mutation', 'code_commune', 'nombre_pieces_principales'].map(I);
  for (const l of L.slice(1)) { const c = l.split(','); if (c[iN] !== 'Vente') continue; let m = M.get(c[iM]); if (!m) M.set(c[iM], m = { p: +c[iV], mai: new Set(), autre: false, s: 0, pi: 0, t: new Map(), lo: 0, la: 0, d: c[iD], c: c[iC] }); if (c[iT] === 'Maison') { m.mai.add(c[iPa] + '|' + c[iS]); m.s = +c[iS]; m.pi = +c[iP] || 0; m.c = c[iC]; if (+c[iLa]) { m.la = +c[iLa]; m.lo = +c[iLo]; } } else if (c[iT] && c[iT] !== 'Dépendance') m.autre = true; if (c[iTe]) m.t.set(c[iPa] + c[iTe], +c[iTe]); }
  for (const m of M.values()) if (m.mai.size === 1 && !m.autre && m.p > 5000 && m.p < 6e5 && m.s >= 40 && m.la) out.push([+m.la.toFixed(3), +m.lo.toFixed(3), Math.round(m.p), m.s, [...m.t.values()].reduce((a, b) => a + b, 0), m.d, m.c, m.pi]);
  return out;
}
export async function chargerVentes(deps) {
  const an = new Date().getFullYear(), out = [];
  for (const d of deps) {
    const f = `donnees/marche-${d}.json`; let v = lire(f, null);
    if (!v || age(f) > 45) {
      const neuf = []; let ratees = 0;
      for (let y = an; y >= an - 5; y--) {
        try { const r = await fetch(`https://files.data.gouv.fr/geo-dvf/latest/csv/${y}/departements/${d}.csv.gz`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(120000) }); if (r.status === 404) continue; if (!r.ok) throw new Error('réponse ' + r.status); neuf.push(...lireVentes(zlib.gunzipSync(Buffer.from(await r.arrayBuffer())).toString('utf8'))); }
        catch (e) { ratees++; console.log('Ventes', d, y, e.message); }
      }
      if (neuf.length && (!ratees || !v)) { v = neuf; if (!ratees) fs.writeFileSync(f, JSON.stringify(v)); } // une année manquante n'efface jamais une liste complète
    }
    if (v) for (const x of v) out.push(x);
  }
  return out;
}
const quart = (T, x) => T.length ? T[Math.round((T.length - 1) * x)] : null, milieu = T => { const L = [...T].sort((a, b) => a - b), n = L.length; return n ? n % 2 ? L[n >> 1] : (L[n / 2 - 1] + L[n / 2]) / 2 : null; };
// Le repère : prix au m² du milieu des maisons semblables vendues autour, multiplié par la surface de celle-ci.
export function comparables(ventes, c, f, nom = () => '') {
  if (!c || !f.surface || !ventes.length) return null;
  const P = ventes.filter(v => Math.abs(v[0] - c.lat) < .3 && Math.abs(v[1] - c.lon) < .4).map(v => [km(c.lat, c.lon, v[0], v[1]), v]).filter(x => x[0] <= 25), grand = f.terrain >= 800;
  const pareilles = P.filter(([, v]) => v[3] >= f.surface * .7 && v[3] <= f.surface * 1.35 && (!grand || v[4] >= 800));
  let L = [], rayon = 0; for (const r of [5, 8, 12, 18, 25]) { L = pareilles.filter(x => x[0] <= r); rayon = r; if (L.length >= 10) break; }
  if (L.length < 5) return null;
  const M = L.map(([, v]) => v[2] / v[3]).sort((a, b) => a - b), a5 = x => Math.round(x * f.surface / 500) * 500, m2 = Math.round(milieu(M)), D = P.map(x => x[1][5]).sort();
  const proche = ([d, v]) => d / rayon + Math.abs(Math.log(v[3] / f.surface)) * 2 + (f.terrain && v[4] ? Math.min(1.5, Math.abs(Math.log(v[4] / f.terrain))) * .35 : .3) + (Date.parse(D.at(-1)) - Date.parse(v[5])) / 31557600000 * .12;
  const ici = P.filter(([, v]) => v[6] === c.insee).map(x => x[1]);
  return { n: L.length, rayon, m2, mediane: a5(milieu(M)), bas: a5(quart(M, .25)), haut: a5(quart(M, .75)), du: D[0].slice(0, 4), au: D.at(-1).slice(0, 7), centre: [c.lat, c.lon],
    ville: { insee: c.insee, n: ici.length, ...(ici.length ? { prix: Math.round(milieu(ici.map(v => v[2])) / 500) * 500, m2: Math.round(milieu(ici.map(v => v[2] / v[3]))), min: Math.min(...ici.map(v => v[2])), max: Math.max(...ici.map(v => v[2])) } : {}) },
    ventes: [...L].sort((x, y) => proche(x) - proche(y)).slice(0, 6).map(([d, v]) => ({ c: nom(v[6]), km: Math.round(d * 10) / 10, p: v[2], s: v[3], t: v[4], d: v[5].slice(0, 7), pi: v[7], la: v[0], lo: v[1] })),
    pts: [...L].sort((x, y) => x[0] - y[0]).slice(0, 60).map(([, v]) => [v[0], v[1], v[2]]) };
}

// Un temps par foyer et par commune, calculé par OSRM (cartes OpenStreetMap), 80 communes par appel.
// RECALAGE : comparé à Google Maps le 29/12/2026 sur des trajets réels, OSRM est 7 % trop lent. L'IGN, utilisé avant, se trompait jusqu'à 30 minutes.
export const RECALAGE = .93;
export async function trajets(communes, foyers, insees, { aller = json, dormir = attendre, fichier = 'donnees/trajets.json' } = {}) {
  let T = lire(fichier, {}); if (T.source !== 'osrm') T = { source: 'osrm', p: {} };
  const K = foyers.map(h => h.lat + ',' + h.lon); for (const k of Object.keys(T.p)) if (!K.includes(k)) delete T.p[k]; for (const k of K) T.p[k] ??= {};
  const L = [...insees].map(i => communes.parInsee.get(i) && [i, communes.parInsee.get(i)]).filter(x => x && K.some(k => !T.p[k][x[0]])); let rates = 0;
  for (let z = 0; z < L.length && rates < 4; z += 80) { const G = L.slice(z, z + 80), pts = [...foyers, ...G.map(x => x[1])].map(p => p.lon + ',' + p.lat).join(';');
    try { const j = await aller(`https://router.project-osrm.org/table/v1/driving/${pts}?sources=${foyers.map((_, n) => n).join(';')}&destinations=${G.map((_, n) => n + foyers.length).join(';')}&annotations=duration`); if (j.code !== 'Ok') throw new Error(j.code || 'réponse vide');
      j.durations.forEach((l, f) => l.forEach((s, n) => { if (s > 0) T.p[K[f]][G[n][0]] = Math.round(s / 60 * RECALAGE); })); await dormir(1300); } catch (e) { rates++; console.log('Trajets', e.message); await dormir(4000); z -= 80; } }
  fs.writeFileSync(fichier, JSON.stringify(T)); const V = {}; for (const i of insees) { const r = K.map(k => T.p[k][i]); if (r.every(Boolean)) V[i] = r; } return V; // jamais un trajet à moitié calculé
}
export async function risques(insees) {
  const f = 'donnees/risques.json', R = lire(f, {});
  for (const i of insees) { if (R[i]) continue; try { const j = await json(`https://georisques.gouv.fr/api/v1/gaspar/risques?code_insee=${i}`); R[i] = [...new Set((j.data?.[0]?.risques_detail || []).map(x => x.libelle_risque_long))].slice(0, 6); await attendre(150); } catch (e) { console.log('Risques', i, e.message); } }
  fs.writeFileSync(f, JSON.stringify(R)); return R;
}
// Périmètres protégés de la commune : base nationale des servitudes et espaces naturels (IGN, API Carto). L'adresse exacte étant cachée, on ne parle que de la commune et de son centre.
export async function zones(insees, budget = 0, { aller = poster, contour = json, dormir = attendre, fichier = 'donnees/zones.json' } = {}) {
  const Z = lire(fichier, {}), fin = Date.now() + budget; let rates = 0, lues = 0;
  for (const i of insees) { if (Z[i] || rates > 6 || Date.now() > fin) continue; try {
    const c = await contour(`https://geo.api.gouv.fr/communes/${i}?fields=contour,centre`), pas = Math.max(1, Math.ceil(Math.max(...(c.contour.type === 'Polygon' ? [c.contour.coordinates[0]] : c.contour.coordinates.map(p => p[0])).map(r => r.length)) / 80)), an = r => { const x = r.filter((_, n) => n % pas === 0 || n === r.length - 1); return x.length > 3 ? x : r; }, geom = c.contour.type === 'Polygon' ? { type: 'Polygon', coordinates: [an(c.contour.coordinates[0])] } : { type: 'MultiPolygon', coordinates: c.contour.coordinates.map(p => [an(p[0])]) }, o = { t: new Date().toISOString().slice(0, 10) };
    for (const [k, u, corps] of [['mh', 'gpu/assiette-sup-s', { categorie: 'AC1' }], ['site', 'gpu/assiette-sup-s', { categorie: 'AC2' }], ['spr', 'gpu/assiette-sup-s', { categorie: 'AC4' }], ['natura', 'nature/natura-habitat', {}], ['oiseaux', 'nature/natura-oiseaux', {}]]) {
      const lit = async g => (await aller('https://apicarto.ign.fr/api/' + u, { geom: g, ...corps })).features || [], F = await lit(geom); if (F.length) { o[k] = F.length; if (k === 'mh' || k === 'spr' || k === 'site') { const p = await lit(c.centre); if (p.length) (o.centre ??= []).push(k); } } await dormir(120); }
    Z[i] = o; if (++lues % 100 === 0) fs.writeFileSync(fichier, JSON.stringify(Z)); } catch (e) { rates++; console.log('Zones', i, e.message); await dormir(1500); } }
  if (lues) { fs.writeFileSync(fichier, JSON.stringify(Z)); console.log('Zones protégées : communes lues', lues); } return Z;
}
const poster = async (u, corps) => { const r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': UA }, body: JSON.stringify(corps), signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error('réponse ' + r.status); return r.json(); };
export { lire };
