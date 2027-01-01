// Le dernier débarrasse : les règles, sans affichage. Le chronomètre tourne sur le téléphone de chacun, à partir du moment où SA question s'affiche : une connexion lente ne fait perdre personne.
// Évènements : dpret {m, v} · dgo {m, g, L, Q} · drep {m, i, x, ms} · dpasse {m, i, q} · dclore {m} · dbilan {m, …} · dchat {x}. Aucun ne porte le protocole de l'autre jeu, qui les ignore donc.
export const MIN2 = 2, NB = 5, MAX = 16, SILENCE = 24 * 36e5;
// Une partie compte cinq questions. Les toutes premières en comptaient dix : elles restent lisibles.
const NBS = [5, 10], nbDe = M => M.Q?.length || NB;
export function graine(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } let a = h >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const melanger = (L, r) => { const T = [...L]; for (let i = T.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [T[i], T[j]] = [T[j], T[i]]; } return T; };
// Le temps pour répondre baisse au fil du repas ; une longue question garde de quoi être lue.
export const delai = (i, q) => Math.round(1000 * Math.max(7, 11 - i) + (q ? Math.max(0, (q.q + (q.z || '')).length - 45) * 45 : 0));
// L'attente avant la question change à chaque fois, la même pour tous : impossible de prendre le rythme.
export const suspense = (g, i) => 700 + Math.floor(graine(g + '|s' + i)() * 1500);
export const poids = (i, n = NB) => i === n - 1 ? 2 : 1;
const qOk = q => !!q && typeof q.q === 'string' && Array.isArray(q.r) && q.r.length === 3 && q.r.every(x => typeof x === 'string' && x) && [0, 1, 2].includes(q.b);
// On avance ensemble : la question suivante s'ouvre quand toute la table a répondu. « manche » : la question en cours. « reste » : ceux qu'on attend.
// Une question : bonne réponse la plus rapide 3 points, la suivante 2, les autres 1. Faux ou trop tard : zéro.
export function noter(M, i) { const q = M.Q[i], J = M.L.filter(k => M.rep[k]?.[i]).map(k => ({ k, ...M.rep[k][i], ok: M.rep[k][i].x === q.b })), B = J.filter(x => x.ok).sort((a, b) => a.ms - b.ms); let r = 0; B.forEach((x, n) => { if (!n || x.ms !== B[n - 1].ms) r = n; x.rang = r + 1; x.n = Math.max(1, 3 - r) * poids(i, nbDe(M)); }); return [...B, ...J.filter(x => !x.ok).map(x => ({ ...x, n: 0, rang: 0 })).sort((a, b) => a.ms - b.ms)]; }
export function table(M) { const T = Object.fromEntries(M.L.map(k => [k, { k, n: 0, ms: 0, faits: 0, ok: 0, best: 0, tard: 0 }])); for (let i = 0; i < nbDe(M); i++) for (const x of noter(M, i)) { const t = T[x.k]; t.n += x.n; t.faits++; t.ms += x.ms; if (x.ok) { t.ok++; if (!t.best || x.ms < t.best) t.best = x.ms; } else if (x.x < 0) t.tard++; } return Object.values(T).sort((a, b) => (b.faits > 0) - (a.faits > 0) || b.n - a.n || b.ok - a.ok || a.ms - b.ms || (a.k < b.k ? -1 : 1)); }
export function lire2(E, now = Date.now()) {
  const P = new Map(), man = m => { if (!P.has(m)) P.set(m, { m, pret: {}, go: null, rep: {}, clos: 0, der: 0, bilan: null }); return P.get(m); };
  for (const e of [...E].sort((x, y) => x.t - y.t || (x.id < y.id ? -1 : 1))) { const j = e.j, m = +j?.m; if (!j || !(m > 0) || typeof j.k !== 'string' || j.k[0] !== 'd') continue; const M = man(m);
    if (j.k === 'dpret') M.pret[e.par] = j.v ? e.t : 0; else if (j.k === 'dgo') { if (!M.go && Array.isArray(j.L) && new Set(j.L).size >= MIN2 && Array.isArray(j.Q) && NBS.includes(j.Q.length) && j.Q.every(qOk)) { M.go = { g: String(j.g), L: [...new Set(j.L.map(String))], Q: j.Q, par: e.par, t: e.t }; M.der = e.t; } }
    else if (j.k === 'drep') { const i = +j.i; if (!M.go || !M.go.L.includes(e.par) || !(i >= 0 && i < M.go.Q.length) || M.clos || e.t - M.der > SILENCE) continue; const R = M.rep[e.par] ||= {}; if (R[i] || i && !R[i - 1]) continue; R[i] = { x: [0, 1, 2].includes(j.x) ? j.x : -1, ms: Math.max(0, Math.min(+j.ms || 0, delai(i, M.go.Q[i]))), t: e.t }; M.der = Math.max(M.der, e.t); }
    else if (j.k === 'dpasse') { const i = +j.i, q = String(j.q); if (!M.go || !M.go.L.includes(q) || q === e.par || !(i >= 0 && i < M.go.Q.length) || M.clos) continue; const R = M.rep[q] ||= {}; if (R[i] || i && !R[i - 1]) continue; R[i] = { x: -1, ms: delai(i, M.go.Q[i]), saut: 1, t: e.t }; M.der = Math.max(M.der, e.t); }
    else if (j.k === 'dclore') { if (M.go && !M.clos) M.clos = e.t; } else if (j.k === 'dbilan') M.bilan ||= { ...j, t: e.t }; }
  const fini = [], toutes = []; let cours = null; for (const m of [...P.keys()].sort((a, b) => a - b)) { const M = P.get(m);
    if (M.bilan && Array.isArray(M.bilan.T)) { const F = { m, court: true, L: M.bilan.T.map(x => x.k), T: M.bilan.T, t: +M.bilan.f || M.bilan.t }; fini.push(F); toutes.push(F); continue; } if (!M.go) continue;
    const S = { m, ...M.go, rep: M.rep, t0: M.go.t, der: M.der, lanceur: M.go.par }, fin = S.L.every(k => M.rep[k]?.[S.Q.length - 1]); if (fin || M.clos || now - M.der > SILENCE) { S.T = table(S); S.t = M.der; S.vide = !S.T.some(x => x.faits); fini.push(S); if (!S.vide) toutes.push(S); } else { S.manche = Math.min(...S.L.map(k => Object.keys(M.rep[k] || {}).length)); S.reste = S.L.filter(k => Object.keys(M.rep[k] || {}).length === S.manche); cours = S; break; } }
  const n = cours ? cours.m + 1 : (fini.at(-1)?.m || 0) + 1, prets = Object.entries(P.get(n)?.pret || {}).filter(x => x[1]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  return { cours, derniere: fini.filter(F => !F.vide).at(-1) || null, fini, toutes, prochaine: n, prets };
}
// Qui gagne, qui débarrasse. Quelqu'un qui n'a jamais répondu n'est pas venu à table : il ne compte pas.
export function issue(F) { const V = F.T.filter(x => x.faits), G = V[0]?.n > 0 ? V[0] : null, D = V.length > 1 ? V.at(-1) : null; return { gagnant: G?.k || null, dernier: D && D.k !== G?.k ? D.k : null, venus: V }; }
export function palmares2(S) { const J = {}; for (const F of S.toutes) { const { gagnant, dernier, venus } = issue(F); venus.forEach((x, z) => { const y = J[x.k] ||= { k: x.k, n: 0, parties: 0, gagnees: 0, vaisselle: 0, best: 0 }; y.parties++; y.n += x.k === gagnant ? 3 : x.k === dernier || !x.n ? 0 : z === 1 ? 2 : 1; if (x.k === gagnant) y.gagnees++; if (x.k === dernier) y.vaisselle++; if (x.best && (!y.best || x.best < y.best)) y.best = x.best; }); } return Object.values(J).sort((a, b) => b.n - a.n || b.gagnees - a.gagnees || a.vaisselle - b.vaisselle || (a.best || 1e9) - (b.best || 1e9)); }
