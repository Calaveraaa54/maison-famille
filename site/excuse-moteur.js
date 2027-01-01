// C'est pas moi ! : les règles, sans affichage. Quatre affaires. Pour chacune : tout le monde écrit son excuse, puis tout le monde vote. La dernière compte double.
// Évènements : epret {m, v} · elance {m, g, L, Q, W, s} · emot {m, i, x, ms} l'excuse · evote {m, i, c, r} j'y crois, quel culot · epasse {m, i, q} · eclore {m} · ebilan {m, …} · echat {x}.
import { graine, melanger } from './vite-moteur.js?v=139';
export { graine }; export const MINE = 2, NA = 4, MAXC = 140, SILENCE = 24 * 36e5, CHIEN = 'le-chien', CHAT = 'le-chat', BETES = [CHIEN, CHAT], TEMPS = [15, 30];
const plat = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const propre = x => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, MAXC);
// À deux ou trois, le vote serait couru d'avance : le chien, puis le chat, glissent leur propre excuse dans le tas.
export const betes = M => { const n = M.nb0 || M.L.length; return M.solo ? [] : n <= 2 ? BETES : n === 3 ? [CHIEN] : []; };
// Du temps pour lire, puis le chrono.
export const lecture = q => Math.max(2500, Math.min(6000, 900 + (q.t + q.q).length * 32));
export const motDe = (M, k, i) => M.W?.length ? M.W[(Math.max(0, M.L.indexOf(k)) * NA + i) % M.W.length] : '';
export const place = (x, mot) => !!mot && new RegExp('(^|[^a-z0-9])' + plat(mot)).test(plat(x));
export const poidsE = (M, i) => i === M.Q.length - 1 ? 2 : 1;
export const texteDe = (M, i, k) => BETES.includes(k) && !M.L.includes(k) ? M.Q[i].c?.[BETES.indexOf(k)] || '' : M.tours[i]?.ex[k]?.x || '';
export const auteurs = (M, i) => [...M.L, ...betes(M)].filter(k => texteDe(M, i, k));
export const candidats = (M, i, k) => melanger(auteurs(M, i).filter(x => x !== k).sort(), graine(M.g + '|v|' + i + '|' + k));
export const votants = (M, i) => M.L.filter(k => !M.tours[i]?.ex[k]?.saut && candidats(M, i, k).length);
// Deux points par « J'y crois », un par « Quel culot », un si le mot imposé est placé.
export function noterE(M, i) { const T = M.tours[i] || { ex: {}, vo: {} }, V = votants(M, i).map(k => [k, T.vo[k]]).filter(x => x[1] && !x[1].saut), A = auteurs(M, i), f = poidsE(M, i), L = [...M.L, ...betes(M)].map(k => { const x = texteDe(M, i, k), c = V.filter(v => v[1].c === k && v[0] !== k).map(v => v[0]), r = V.filter(v => v[1].r === k && v[0] !== k).map(v => v[0]), w = M.L.includes(k) && !BETES.includes(k) ? motDe(M, k, i) : '', m = !!x && place(x, w); return { k, x, c, r, w, m, n: A.includes(k) ? (c.length * 2 + r.length + (m ? 1 : 0)) * f : 0, ms: T.ex[k]?.ms || 0 }; }); return L.sort((a, b) => !!b.x - !!a.x || b.n - a.n || b.c.length - a.c.length || b.r.length - a.r.length || a.ms - b.ms || (a.k < b.k ? -1 : 1)); }
export function tableE(M) { const S = {}; for (const k of [...M.L, ...betes(M)]) S[k] = { k, n: 0, cru: 0, culot: 0, mots: 0, ecrits: 0, gagnes: 0 }; for (let i = 0; i < M.manche; i++) noterE(M, i).forEach((x, z) => { const s = S[x.k]; s.n += x.n; s.cru += x.c.length; s.culot += x.r.length; if (x.m) s.mots++; if (x.x) s.ecrits++; if (!z && x.n) s.gagnes++; }); return Object.values(S).sort((a, b) => b.n - a.n || b.cru - a.cru || b.culot - a.culot || (a.k < b.k ? -1 : 1)); }
// La meilleure excuse humaine de chaque affaire : elles vont dans le livre d'or.
export const fleurs = M => M.B || Array.from({ length: M.manche || 0 }, (_, i) => { const x = noterE(M, i).find(y => y.x && !BETES.includes(y.k) && y.c.length + y.r.length); return x ? { k: x.k, x: x.x, t: M.Q[i].t, p: M.Q[i].p, v: x.c.length + x.r.length } : null; }).filter(Boolean);
const qOk = q => !!q && typeof q.t === 'string' && typeof q.q === 'string' && typeof q.a === 'string' && /^[a-z0-9-]{1,60}$/.test(q.p);
function avancerE(S) { S.manche = 0; for (; S.manche < S.Q.length; S.manche++) { const T = S.tours[S.manche] ||= { ex: {}, vo: {}, pa: {} }; for (const k of [...Object.keys(T.pa), ...Object.keys(S.depuis || {}).filter(k => S.depuis[k] > S.manche)]) { T.ex[k] ||= { x: '', ms: 0, saut: 1 }; T.vo[k] ||= { c: '', r: '', saut: 1 }; } S.phase = 'ecrire'; S.reste = S.L.filter(k => !T.ex[k]); if (S.reste.length) break; S.phase = 'voter'; S.reste = votants(S, S.manche).filter(k => !T.vo[k]); if (S.reste.length) break; } }
export function lire4(E, now = Date.now()) {
  const P = new Map(), man = m => { if (!P.has(m)) P.set(m, { m, pret: {}, go: null, tours: {}, clos: 0, der: 0, bilan: null }); return P.get(m); }, rang = e => e.j?.k === 'elance' ? 0 : 1;
  // Les horloges des téléphones ne sont pas toutes à l'heure : le début de la partie est toujours lu en premier.
  for (const e of [...E].sort((x, y) => rang(x) - rang(y) || x.t - y.t || (x.id < y.id ? -1 : 1))) { const j = e.j, m = +j?.m; if (!j || !(m > 0) || typeof j.k !== 'string' || j.k[0] !== 'e') continue; const M = man(m);
    if (j.k === 'epret') { M.pret[e.par] = j.v ? e.t : 0; continue; } if (j.k === 'ebilan') { M.bilan ||= { ...j, t: e.t }; continue; } if (j.k === 'eclore') { if (M.go) M.clos ||= e.t; continue; }
    if (j.k === 'elance') { const L = [...new Set((Array.isArray(j.L) ? j.L : []).map(String))]; if (!M.go && L.length >= MINE && Array.isArray(j.Q) && j.Q.length && j.Q.every(qOk)) { M.go = { g: String(j.g), L, Q: j.Q, W: Array.isArray(j.W) ? j.W.map(String) : [], s: TEMPS.includes(+j.s) ? +j.s : 15, solo: j.solo ? 1 : 0, nb0: L.length, par: e.par, t: e.t }; M.der = e.t; } continue; }
    // Quelqu'un entre en classe en cours d'affaire : il joue dès qu'une excuse peut encore s'écrire.
    if (j.k === 'ejoin') { const G = M.go; if (!G || M.clos || G.solo || G.L.includes(e.par) || e.t - M.der > SILENCE) continue; const S = { ...G, tours: M.tours }; avancerE(S); if (S.manche >= G.Q.length) continue; (G.depuis ||= {})[e.par] = S.manche + (S.phase === 'voter' ? 1 : 0); G.L.push(e.par); M.der = Math.max(M.der, Math.min(e.t, now)); continue; }
    const i = +j.i; if (!M.go || !(i >= 0 && i < M.go.Q.length)) continue; const T = M.tours[i] ||= { ex: {}, vo: {}, pa: {} }; if (!M.go.L.includes(j.k === 'epasse' ? String(j.q) : e.par)) continue; M.der = Math.max(M.der, Math.min(e.t, now));
    if (j.k === 'emot') T.ex[e.par] ||= { x: propre(j.x), ms: Math.max(0, +j.ms || 0), t: e.t }; else if (j.k === 'evote') T.vo[e.par] ||= { c: String(j.c), r: String(j.r), t: e.t }; else if (j.k === 'epasse') T.pa[String(j.q)] = 1; }
  const fini = [], toutes = []; let cours = null; for (const m of [...P.keys()].sort((a, b) => a - b)) { const M = P.get(m);
    if (M.bilan && Array.isArray(M.bilan.T)) { const F = { m, court: true, L: M.bilan.T.map(x => x.k), T: M.bilan.T, B: M.bilan.B || [], t: +M.bilan.f || M.bilan.t }; fini.push(F); toutes.push(F); continue; } if (!M.go) continue;
    const S = { m, ...M.go, tours: M.tours, t0: M.go.t, der: M.der, lanceur: M.go.par, manche: 0, phase: 'ecrire', reste: [] };
    avancerE(S);
    if (S.manche >= S.Q.length || M.clos || now - M.der > SILENCE) { S.T = tableE(S); S.t = M.der; S.vide = !S.manche; fini.push(S); if (!S.vide) toutes.push(S); continue; }
    cours = S; break; }
  const n = cours ? cours.m + 1 : (fini.at(-1)?.m || 0) + 1, prets = Object.entries(P.get(n)?.pret || {}).filter(x => x[1]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  return { cours, derniere: fini.filter(F => !F.vide).at(-1) || null, fini, toutes, prochaine: n, prets };
}
export function issueE(F) { const V = F.T.filter(x => x.ecrits), H = V.filter(x => !BETES.includes(x.k)), G = V[0]?.n > 0 ? V[0].k : null, D = H.length > 1 ? H.at(-1).k : null; return { gagnant: G, dernier: D !== G ? D : null, venus: V }; }
export function palmaresE(S) { const J = {}; for (const F of S.toutes) { const { gagnant, dernier, venus } = issueE(F); venus.filter(x => !BETES.includes(x.k)).forEach((x, z) => { const y = J[x.k] ||= { k: x.k, n: 0, parties: 0, gagnees: 0, cru: 0, culot: 0 }; y.parties++; y.cru += x.cru || 0; y.culot += x.culot || 0; y.n += x.k === gagnant ? 3 : x.k === dernier || !x.n ? 0 : z <= 1 ? 2 : 1; if (x.k === gagnant) y.gagnees++; }); } return Object.values(J).sort((a, b) => b.n - a.n || b.gagnees - a.gagnees || b.cru - a.cru || b.culot - a.culot); }
// Une partie neuve : des affaires et des mots qu'on n'a pas vus depuis longtemps.
export function dossier(g, n, { affaires, mots, vus = [], cle, famille = [] }) { const r = graine(g + '|dossier'), frais = affaires.filter(a => !vus.includes(cle(a))), T = melanger(frais.length >= NA ? frais : affaires, r).slice(0, NA), f = melanger(famille.filter(a => !vus.includes(cle(a))), r)[0]; if (f) T[1 + Math.floor(r() * (NA - 1))] = f; return { Q: T.map(q => n <= 3 ? q : { p: q.p, t: q.t, a: q.a, q: q.q }), W: melanger(mots, r).slice(0, Math.min(mots.length, n * NA)) }; }
export const priveeE = s => { const [p, t, a, q, c, z] = String(s).split('|').map(x => x.trim()); return t && a && q && c && z ? { p, t, a, q, c: [c, z] } : null; };
