// Données publiques gratuites : communes, ventes réelles (DVF), temps de route (IGN), risques (Géorisques).
import fs from 'node:fs'; import zlib from 'node:zlib';
import { json, attendre, UA } from './reseau.mjs'; import { sansAccent } from '../site/analyse.mjs';
const lire = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const age = f => { try { return (Date.now() - fs.statSync(f).mtimeMs) / 864e5; } catch { return 1e9; } };
const plat = s => ' ' + sansAccent(s).replace(/\bste?\b/g, m => m === 'st' ? 'saint' : 'sainte').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
export const km = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return 6371 * Math.hypot(x, y); };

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

export async function chargerVentes(deps) {
  const an = new Date().getFullYear(), out = [];
  for (const d of deps) {
    const f = `donnees/ventes-${d}.json`; let v = lire(f, null);
    if (!v || age(f) > 90) {
      const neuf = [];
      for (const y of [an, an - 1, an - 2, an - 3]) {
        try {
          const r = await fetch(`https://files.data.gouv.fr/geo-dvf/latest/csv/${y}/departements/${d}.csv.gz`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(120000) }); if (!r.ok) continue;
          const L = zlib.gunzipSync(Buffer.from(await r.arrayBuffer())).toString('utf8').split('\n'), H = L[0].split(','), I = n => H.indexOf(n), M = new Map();
          const [iM, iN, iV, iT, iS, iTe, iLo, iLa, iPa] = ['id_mutation', 'nature_mutation', 'valeur_fonciere', 'type_local', 'surface_reelle_bati', 'surface_terrain', 'longitude', 'latitude', 'id_parcelle'].map(I);
          for (const l of L.slice(1)) { const c = l.split(','); if (c[iN] !== 'Vente') continue; let m = M.get(c[iM]); if (!m) M.set(c[iM], m = { p: +c[iV], mai: new Set(), autre: false, s: 0, t: new Map(), lo: +c[iLo], la: +c[iLa] }); if (c[iT] === 'Maison') { m.mai.add(c[iPa] + '|' + c[iS]); m.s = +c[iS]; } else if (c[iT] && c[iT] !== 'Dépendance') m.autre = true; if (c[iTe]) m.t.set(c[iPa] + c[iTe], +c[iTe]); }
          for (const m of M.values()) if (m.mai.size === 1 && !m.autre && m.p > 5000 && m.p < 6e5 && m.s >= 40 && m.la) neuf.push([+m.la.toFixed(3), +m.lo.toFixed(3), Math.round(m.p), m.s, [...m.t.values()].reduce((a, b) => a + b, 0), y]);
        } catch (e) { console.log('Ventes', d, y, e.message); }
      }
      if (neuf.length) { v = neuf; fs.writeFileSync(f, JSON.stringify(v)); }
    }
    if (v) out.push(...v);
  }
  return out;
}
export function comparables(ventes, c, f) {
  if (!c || !f.surface) return null; let l = [];
  for (const r of [8, 15, 25]) { l = ventes.filter(v => Math.abs(v[0] - c.lat) < .3 && km(c.lat, c.lon, v[0], v[1]) <= r && v[3] >= f.surface * .7 && v[3] <= f.surface * 1.35 && (!f.terrain || f.terrain < 800 || v[4] >= 800)); if (l.length >= 8 || r === 25) { if (l.length < 5) return null; const p = l.map(v => v[2]).sort((a, b) => a - b), q = x => p[Math.floor((p.length - 1) * x)]; return { n: p.length, rayon: r, bas: q(.25), mediane: q(.5), haut: q(.75) }; } }
}

export async function trajets(communes, foyers, insees) {
  const f = 'donnees/trajets.json', T = lire(f, {}), cle = foyers.map(x => x.lat + ',' + x.lon).join('|'); if (T.cle !== cle) { T.cle = cle; T.v = {}; }
  let n = 0; for (const i of insees) { if (T.v[i]) continue; const c = communes.parInsee.get(i); if (!c) continue;
    try { const r = []; for (const h of foyers) { const j = await json(`https://data.geopf.fr/navigation/itineraire?resource=bdtopo-osrm&start=${h.lon},${h.lat}&end=${c.lon},${c.lat}&profile=car&optimization=fastest&getSteps=false&geometryFormat=polyline`); r.push(Math.round(j.duration / 60)); await attendre(220); } T.v[i] = r; if (++n % 40 === 0) fs.writeFileSync(f, JSON.stringify(T)); } catch (e) { console.log('Trajet', c.nom, e.message); } }
  fs.writeFileSync(f, JSON.stringify(T)); return T.v;
}
export async function risques(insees) {
  const f = 'donnees/risques.json', R = lire(f, {});
  for (const i of insees) { if (R[i]) continue; try { const j = await json(`https://georisques.gouv.fr/api/v1/gaspar/risques?code_insee=${i}`); R[i] = [...new Set((j.data?.[0]?.risques_detail || []).map(x => x.libelle_risque_long))].slice(0, 6); await attendre(150); } catch (e) { console.log('Risques', i, e.message); } }
  fs.writeFileSync(f, JSON.stringify(R)); return R;
}
export { lire };
