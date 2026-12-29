// La cote : combien vaut une maison de CE style, dans CET état, à CET endroit. Calculée sur toutes les annonces suivies, pas sur le prix affiché.
// Mesuré le 29/12/2026 sur 4 776 maisons (chaque prix caché puis recalculé) : écart typique 23 %, contre 40 % avec le seul prix au m² du secteur.
import { extraireFaits, estimerTravaux, norme } from '../site/analyse.mjs';
const milieu = L => { const S = [...L].sort((a, b) => a - b); return S.length ? S[S.length >> 1] : null; };
const ETATS = ['ruine', 'total', 'partiel', 'rafraichir', 'bon'], DPE = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
export const trait = (texte, x) => { const t = norme(texte); return { ...x, dep: +/grange|dependance|hangar|etable/.test(t), mit: +(/mitoyen/.test(t) && !/non[- ]mitoyen/.test(t)), pierre: +/\bpierres?\b|longere|corps de ferme|caractere/.test(t), pisc: +/piscine/.test(t), pav: +/pavillon|plain[- ]pied|sous-sol/.test(t) }; };
const X = x => [1, Math.log(x.s), Math.log((x.te || 0) + 200), Math.log(x.m), Math.log((x.pop || 0) + 100), ...ETATS.map(k => +(x.n === k)), ...DPE.map(k => +(x.dpe === k)), x.dep, x.mit, x.pierre, x.pisc, x.pav, Math.min(6, x.ch || 0)];
const produit = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
function regresser(D) { const n = X(D[0]).length, M = Array.from({ length: n }, () => Array(n + 1).fill(0)); for (const d of D) { const x = X(d), y = Math.log(d.p); for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) M[i][j] += x[i] * x[j]; M[i][n] += x[i] * y; } } for (let i = 1; i < n; i++) M[i][i] += 2;
  for (let i = 0; i < n; i++) { let p = i; for (let k = i; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } } return M.map((m, i) => m[n] / m[i]); }
// Prix au m² du milieu des vraies ventes autour de chaque commune.
export function secteurs(ventes) { const G = new Map(), memo = new Map(); for (const v of ventes) if (v[3] >= 60 && v[4] >= 300) { const k = Math.floor(v[0] / .1) + ',' + Math.floor(v[1] / .14); (G.get(k) || G.set(k, []).get(k)).push(v[2] / v[3]); }
  return c => { if (!memo.has(c.insee)) { const a = Math.floor(c.lat / .1), b = Math.floor(c.lon / .14), L = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) L.push(...(G.get((a + i) + ',' + (b + j)) || [])); memo.set(c.insee, L.length >= 15 ? milieu(L) : null); } return memo.get(c.insee); }; }
export const ligne = (a, c, m) => { const f = extraireFaits('', a.texte), s = a.surface || f.surface, dpe = a.dpe || f.dpe || '', tv = s && estimerTravaux(norme((a.titre || '') + ' . ' + a.texte), { surface: s, dpe }); if (!m || !s || s < 35 || s > 400 || !(a.prix >= 8000) || tv.nue || /viager/i.test(a.texte)) return null; return trait((a.titre || '') + ' . ' + a.texte, { url: a.url, p: a.prix, s, te: a.terrain || f.terrain || 0, n: tv.niveau, nom: tv.nom, dpe, ch: a.chambres || f.chambres || 0, m, pop: c.pop, la: c.lat, lo: c.lon, c: c.nom }); };
export function coter(L) {
  if (L.length < 300) return () => null; const w = regresser(L); for (const x of L) x.r = Math.log(x.p) - produit(w, X(x));
  return x => { if (!x || !x.m || !x.s) return null; let s = 0, q = 0; const P = [];
    for (const y of L) { if (y.url === x.url || x.memes?.has(y.url)) continue; const d2 = ((x.la - y.la) / .12) ** 2 + ((x.lo - y.lo) / .17) ** 2; if (d2 > 14) continue; const ds = Math.log(x.s / y.s), dt = Math.log(((x.te || 0) + 300) / ((y.te || 0) + 300)); if (d2 <= 9) { const g = Math.exp(-d2 / 2 - (ds / .3) ** 2 / 2); s += g * y.r; q += g; }
      if (y.n === x.n && Math.abs(ds) < .32 && Math.abs(dt) < 1.1) P.push([d2 / 6 + (ds / .2) ** 2 + (dt / .7) ** 2 + (y.dep !== x.dep) * .8 + (y.pierre !== x.pierre) * .8 + (y.pav !== x.pav) * .8, y]); }
    const v = Math.exp(produit(w, X(x)) + s / (q + 3)), sem = P.sort((a, b) => a[0] - b[0]).slice(0, 5).map(z => z[1]);
    return { v: Math.round(v / 500) * 500, n: P.length, etat: Math.round((Math.exp(w[5 + ETATS.indexOf(x.n)] || 0) - 1) * 100), semblables: sem.map(y => ({ c: y.c, p: y.p, s: y.s, t: y.te, dpe: y.dpe, url: y.url })) }; };
}
