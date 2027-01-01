// On dirait une patate : les règles, sans affichage. Chacun dessine trois fois. Le trait est horodaté : on peut le suivre en direct, ou le revoir plus tard à la même vitesse, avec les mêmes 20 secondes.
// Évènements : tpret {m, v} · tlance {m, g, L} · tgo {m, i, w} · tmot {m, i, x} · ttr {m, i, ms} trouvé · trate {m, i} · tsif {m, i} coup de sifflet · tpasse {m, i, q} · tclore {m} · tbilan {m, …} · tchat {x}.
import { graine, melanger } from './vite-moteur.js?v=109';
export { graine }; export const MINP = 2, MAXP = 8, TOURS = 3, DUREE = 20000, SILENCE = 24 * 36e5;
export const points = ms => Math.max(1, 10 - Math.floor(ms / 2000));
export const ordreDe = (g, L) => melanger([...L].sort(), graine(g + '|ordre'));
export const dessinateur = (M, i) => M.solo ? 'le-chat' : M.ordre[i % M.ordre.length];
// Le résultat d'un dessin : jusqu'à 10 points pour qui trouve vite, la moitié de la moyenne pour qui dessine. Un coup de sifflet annule tout.
export function noterT(M, i) { const T = M.tours[i] || {}, d = dessinateur(M, i), G = M.L.filter(k => k !== d), R = G.filter(k => T.rep?.[k]).map(k => ({ k, ...T.rep[k], n: !T.annule && T.rep[k].ok ? points(T.rep[k].ms) : 0 })).sort((a, b) => b.ok - a.ok || a.ms - b.ms); return { d, L: R, dn: T.annule || !T.go ? 0 : Math.ceil(R.reduce((s, x) => s + x.n, 0) / Math.max(1, G.length) / 2), annule: !!T.annule, saute: !T.go }; }
export function tableT(M) { const S = Object.fromEntries(M.L.map(k => [k, { k, n: 0, trouve: 0, best: 0, vus: 0, dessine: 0 }])); for (let i = 0; i < M.manche; i++) { const N = noterT(M, i); if (S[N.d]) { S[N.d].n += N.dn; if (!N.saute) S[N.d].dessine++; } for (const x of N.L) { const s = S[x.k]; s.n += x.n; if (x.ok && !N.annule) { s.trouve++; s.vus++; if (!s.best || x.ms < s.best) s.best = x.ms; } } } return Object.values(S).sort((a, b) => b.n - a.n || b.trouve - a.trouve || (a.best || 9e9) - (b.best || 9e9) || (a.k < b.k ? -1 : 1)); }
export function lire3(E, now = Date.now()) {
  const P = new Map(), man = m => { if (!P.has(m)) P.set(m, { m, pret: {}, go: null, tours: {}, clos: 0, der: 0, bilan: null }); return P.get(m); };
  for (const e of [...E].sort((x, y) => x.t - y.t || (x.id < y.id ? -1 : 1))) { const j = e.j, m = +j?.m; if (!j || !(m > 0) || typeof j.k !== 'string' || j.k[0] !== 't') continue; const M = man(m);
    if (j.k === 'tpret') { M.pret[e.par] = j.v ? e.t : 0; continue; } if (j.k === 'tbilan') { M.bilan ||= { ...j, t: e.t }; continue; }
    if (j.k === 'tlance') { const L = [...new Set((Array.isArray(j.L) ? j.L : []).map(String))]; if (!M.go && L.length >= MINP) { M.go = { g: String(j.g), L, solo: +j.solo || 0, par: e.par, t: e.t }; M.der = e.t; } continue; }
    if (!M.go || M.clos) continue; const L = M.go.L, F = { L, solo: M.go.solo, ordre: M.ordre ||= ordreDe(M.go.g, L) }, NB = F.solo || L.length * TOURS; if (j.k === 'tclore') { M.clos = e.t; continue; }
    const i = +j.i; if (!(i >= 0 && i < NB)) continue; const T = M.tours[i] ||= { go: null, rep: {}, mots: [], sif: {} }, d = dessinateur(F, i);
    if (j.k === 'tgo') { if (!T.go && e.par === d && j.w && !T.saute) { T.go = { w: String(j.w), t: e.t }; M.der = Math.max(M.der, e.t); } }
    else if (j.k === 'tpasse') { const q = String(j.q); if (q === d ? !T.go : L.includes(q) && T.go && !T.rep[q]) { if (q === d) T.saute = 1; else T.rep[q] = { ok: 0, ms: DUREE, saut: 1, t: e.t }; M.der = Math.max(M.der, e.t); } }
    else if (T.go && L.includes(e.par) && e.par !== d) { if (j.k === 'tmot') T.mots.push({ id: e.id, k: e.par, x: String(j.x || '').slice(0, 40), t: e.t }); else if (j.k === 'ttr' || j.k === 'trate') { T.rep[e.par] ||= { ok: j.k === 'ttr' ? 1 : 0, ms: j.k === 'ttr' ? Math.max(0, Math.min(DUREE, +j.ms || 0)) : DUREE, t: e.t }; M.der = Math.max(M.der, e.t); } else if (j.k === 'tsif') { T.sif[e.par] = 1; if (Object.keys(T.sif).length * 2 >= L.length - 1) { T.annule = 1; M.der = Math.max(M.der, e.t); } } } }
  const fini = [], toutes = []; let cours = null; for (const m of [...P.keys()].sort((a, b) => a - b)) { const M = P.get(m);
    if (M.bilan && Array.isArray(M.bilan.T)) { const F = { m, court: true, L: M.bilan.T.map(x => x.k), T: M.bilan.T, t: +M.bilan.f || M.bilan.t }; fini.push(F); toutes.push(F); continue; } if (!M.go) continue;
    const S = { m, ...M.go, ordre: M.ordre || ordreDe(M.go.g, M.go.L), tours: M.tours, t0: M.go.t, der: M.der, lanceur: M.go.par }; S.NB = S.solo || S.L.length * TOURS;
    const complet = i => { const T = M.tours[i]; return !!T && (T.saute || T.annule || !!T.go && S.L.every(k => k === dessinateur(S, i) || T.rep[k])); }; S.manche = 0; while (S.manche < S.NB && complet(S.manche)) S.manche++;
    if (S.manche >= S.NB || M.clos || now - M.der > SILENCE) { S.T = tableT(S); S.t = M.der; S.vide = !S.manche; fini.push(S); if (!S.vide) toutes.push(S); continue; }
    const T = M.tours[S.manche]; S.d = dessinateur(S, S.manche); S.go = T?.go || null; S.reste = S.go ? S.L.filter(k => k !== S.d && !T.rep[k]) : [S.d]; cours = S; break; }
  const n = cours ? cours.m + 1 : (fini.at(-1)?.m || 0) + 1, prets = Object.entries(P.get(n)?.pret || {}).filter(x => x[1]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  return { cours, derniere: fini.filter(F => !F.vide).at(-1) || null, fini, toutes, prochaine: n, prets };
}
export function palmaresT(S) { const J = {}; for (const F of S.toutes) F.T.forEach((x, z) => { const y = J[x.k] ||= { k: x.k, n: 0, parties: 0, gagnees: 0, trouve: 0, best: 0 }; y.parties++; y.trouve += x.trouve || 0; if (!z && x.n > 0) { y.gagnees++; y.n += 3; } else if (z === 1 && F.T.length > 2 && x.n) y.n += 2; else if (x.n && z < F.T.length - 1) y.n++; if (x.best && (!y.best || x.best < y.best)) y.best = x.best; }); return Object.values(J).sort((a, b) => b.n - a.n || b.gagnees - a.gagnees || b.trouve - a.trouve); }
