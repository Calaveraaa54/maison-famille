// Vue du ciel : où est la maison, son terrain au cadastre, ses voisins. Sources de l'État : photo aérienne et bâtiments IGN, cadastre, registre des diagnostics énergie (ADEME).
// Règle : rien n'est entouré sans preuve. Le calcul se fait dans le navigateur ; aucune adresse n'est écrite dans le site public.
const get = async u => { const c = new AbortController(), t = setTimeout(() => c.abort(), 14000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } };
const wfs = (t, la, lo, m) => { const d = m / 110574, e = m / (111320 * Math.cos(la * Math.PI / 180)); return get(`https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=${t}&OUTPUTFORMAT=application/json&SRSNAME=EPSG:4326&COUNT=900&BBOX=${[la - d, lo - e, la + d, lo + e].map(x => x.toFixed(6)).join(',')},urn:ogc:def:crs:EPSG::4326`); };
// Repère local en mètres.
export const plan = (la0, lo0) => { const k = 111320 * Math.cos(la0 * Math.PI / 180); return ([lo, la]) => [(lo - lo0) * k, (la - la0) * 110574]; };
const polys = g => g.type === 'MultiPolygon' ? g.coordinates : g.type === 'Polygon' ? [g.coordinates] : [];
export const dedansA = ([x, y], A) => { let r = false; for (let i = 0, j = A.length - 1; i < A.length; j = i++) { const [a, b] = A[i], [c, d] = A[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
export const dedans = (p, P) => P.some(R => dedansA(p, R[0]) && !R.slice(1).some(T => dedansA(p, T)));
const seg = ([x, y], [a, b], [c, d]) => { const u = c - a, v = d - b, l = u * u + v * v, t = l ? Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / l)) : 0; return Math.hypot(x - a - t * u, y - b - t * v); };
export const dPt = (p, P) => { if (dedans(p, P)) return 0; let m = 1e9; for (const R of P) for (const A of R) for (let i = 1; i < A.length; i++) m = Math.min(m, seg(p, A[i - 1], A[i])); return m; };
export const dPP = (P, Q) => { let m = 1e9; for (const [X, Y] of [[P, Q], [Q, P]]) for (const R of X) for (const p of R[0]) { m = Math.min(m, dPt(p, Y)); if (!m) return 0; } return m; };
// Les deux points les plus proches de deux bâtiments, pour tracer la distance au voisin.
export const lien = (P, Q) => { let m = 1e9, r = null; const pr = (p, a, b) => { const u = b[0] - a[0], v = b[1] - a[1], l = u * u + v * v, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / l)) : 0; return [a[0] + t * u, a[1] + t * v]; }; for (const [X, Y, s] of [[P, Q, 0], [Q, P, 1]]) for (const R of X) for (const p of R[0]) for (const S of Y) for (let i = 1; i < S[0].length; i++) { const q = pr(p, S[0][i - 1], S[0][i]), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < m) { m = d; r = s ? [q, p] : [p, q]; } } return r; };
export const retour = (la0, lo0) => { const k = 111320 * Math.cos(la0 * Math.PI / 180); return ([x, y]) => [la0 + y / 110574, lo0 + x / k]; };
const aire = A => { let s = 0; for (let i = 1; i < A.length; i++) s += A[i - 1][0] * A[i][1] - A[i][0] * A[i - 1][1]; return Math.abs(s / 2); };
const surf = P => P.reduce((s, R) => s + aire(R[0]) - R.slice(1).reduce((q, T) => q + aire(T), 0), 0);
const cotes = P => { const A = P.flatMap(R => R[0]), X = A.map(p => p[0]), Y = A.map(p => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
// Part d'une forme qui se trouve sur une autre, par points réguliers.
const part = (P, Q) => { const [a, b, c, d] = cotes(P), s = Math.max(.7, Math.min(c - a, d - b) / 9); let n = 0, k = 0; for (let x = a + s / 2; x < c; x += s) for (let y = b + s / 2; y < d; y += s) if (dedans([x, y], P)) { n++; if (dedans([x, y], Q)) k++; } return n ? k / n : 0; };
const habite = b => b.logements > 0 || /r[ée]sidentiel/i.test(b.usage);

export function lireAutour(jp, jb, la, lo) {
  const M = plan(la, lo), F = f => polys(f.geometry).map(R => R.map(A => A.map(M)));
  const parcelles = (jp.features || []).map(f => ({ id: f.properties.idu, m2: +f.properties.contenance || 0, geo: f.geometry, P: F(f) })), bat = (jb.features || []).map(f => ({ id: f.properties.cleabs, logements: +f.properties.nombre_de_logements || 0, usage: f.properties.usage_1 || '', geo: f.geometry, P: F(f) }));
  for (const b of bat) b.m2 = surf(b.P); return { parcelles, bat };
}
// Le terrain annoncé se retrouve-t-il au cadastre ? Une parcelle seule, ou un petit groupe qui se touche et contient la maison.
export function terrainDe(parcelles, base, annonce) {
  if (!base || !annonce) return null; const rond = annonce % 100 === 0, tol = rond ? annonce * .012 : Math.max(2, annonce * .001), ok = s => Math.abs(s - annonce) <= tol; if (ok(base.m2)) return { L: [base], sur: true };
  const pres = parcelles.filter(p => p.m2 && p.m2 <= annonce + tol), vois = new Map(), V = p => { if (!vois.has(p)) vois.set(p, pres.filter(q => q !== p && dPP(p.P, q.P) < .6)); return vois.get(p); }, vu = new Set(), T = []; let file = [[base]], n = 0;
  for (let taille = 2; taille <= (rond ? 2 : 4) && !T.length; taille++) { const suite = []; for (const G of file) for (const g of G) for (const q of V(g)) { if (G.includes(q) || ++n > 6000) continue; const H = [...G, q], k = H.map(x => x.id).sort().join(); if (vu.has(k)) continue; vu.add(k); const s = H.reduce((t, x) => t + x.m2, 0); if (ok(s)) T.push(H); else if (s < annonce) suite.push(H); } file = suite; }
  return T.length === 1 ? { L: T[0], sur: !rond && (T[0].length <= 3 || Math.abs(T[0].reduce((t, x) => t + x.m2, 0) - annonce) <= 2) } : null;
}
export function etudier({ parcelles, bat }, o = {}) {
  const O = [0, 0], D = bat.map(b => ({ b, d: dPt(O, b.P) })).filter(x => x.b.m2 >= 25).sort((x, y) => x.d - y.d), H = D.filter(x => habite(x.b)), ici = o.choisie ? D[0] : H[0]?.d <= 45 ? H[0] : D[0]?.d <= 25 ? D[0] : null, doute = !o.choisie && H[1] && H[0] && H[0].d > 4 && H[1].d - H[0].d < 8;
  const parc = q => parcelles.map(p => ({ p, k: part(q.P, p.P) })).sort((x, y) => y.k - x.k)[0]; let maison = ici?.b || null, base = null, terrain = null;
  // Le terrain annoncé départage : si une maison toute proche est posée sur un terrain exactement de la bonne taille, c'est elle.
  if (o.terrain && !o.choisie) for (const x of H.filter(x => x.d <= 60).slice(0, 5)) { const q = parc(x.b), t = q?.k > .5 ? terrainDe(parcelles, q.p, o.terrain) : null; if (t?.sur) { maison = x.b; base = q.p; terrain = t; break; } }
  if (!base && maison) { const q = parc(maison); base = q?.k > .3 ? q.p : null; } if (!base) base = parcelles.find(p => dedans(O, p.P)) || null;
  if (o.ids?.length) { const L = parcelles.filter(p => o.ids.includes(p.id)); if (L.length) terrain = { L, main: true }; } else if (!terrain) terrain = terrainDe(parcelles, base, o.terrain);
  const L = terrain?.L || (base ? [base] : []), sol = L.flatMap(p => p.P), voisins = maison ? bat.filter(b => b !== maison && habite(b) && !(sol.length && part(b.P, sol) > .5)).map(b => ({ b, d: dPP(maison.P, b.P) })).sort((x, y) => x.d - y.d) : [];
  // Mitoyenne : le bâtiment dépasse chez le voisin, touche un bâtiment posé sur un autre terrain, ou compte plusieurs logements.
  let colle = null; if (maison && sol.length) { const dehors = 1 - part(maison.P, sol), t = bat.find(b => b !== maison && b.m2 >= 20 && dPP(maison.P, b.P) < .4 && part(b.P, sol) < .4); colle = dehors > .2 || t ? 'oui' : maison.logements > 1 ? 'peut-etre' : dehors > .08 ? 'peut-etre' : 'non'; }
  const m2 = L.reduce((s, p) => s + p.m2, 0);
  return { maison, L, m2, concorde: !!(terrain?.sur || terrain?.main && o.terrain && Math.abs(m2 - o.terrain) <= Math.max(3, o.terrain * .02)), terrainSur: terrain?.sur || false, doute: doute && !terrain?.sur, voisins, n50: voisins.filter(v => v.d <= 50).length, n100: voisins.filter(v => v.d <= 100).length, colle };
}
export const autour = async (la, lo, r = 260) => { const [p, b] = await Promise.all([wfs('CADASTRALPARCELS.PARCELLAIRE_EXPRESS:parcelle', la, lo, r), wfs('BDTOPO_V3:batiment', la, lo, r)]); return lireAutour(p, b, la, lo); };
const memo = new Map();
export async function registre(num) { if (!/^[0-9A-Z]{13}$/.test(num || '')) return null; if (memo.has(num)) return memo.get(num); const j = await get('https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant/lines?size=1&select=numero_dpe,_geopoint,statut_geocodage,numero_voie_ban&qs=' + encodeURIComponent(`numero_dpe:"${num}"`)), x = j.results?.[0], [la, lo] = (x?._geopoint || '').split(',').map(Number), r = x && x.numero_dpe === num && Number.isFinite(la) && Number.isFinite(lo) && la > 41 && la < 52 ? { la, lo, precis: !!x.numero_voie_ban && !/non g/i.test(x.statut_geocodage || 'non g') } : null; memo.set(num, r); return r; }
export const chercherLieu = async (q, insee) => { const j = await get(`https://data.geopf.fr/geocodage/search?limit=5&q=${encodeURIComponent(q)}${insee ? '&citycode=' + insee : ''}`); return (j.features || []).map(f => ({ n: f.properties.label, la: f.geometry.coordinates[1], lo: f.geometry.coordinates[0] })); };
export const commune = async (nom, cp) => { const L = await get(`https://geo.api.gouv.fr/communes?codePostal=${encodeURIComponent(cp)}&fields=nom,code,mairie,contour`), n = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, ''); return L.find(c => n(c.nom) === n(nom)) || null; };
