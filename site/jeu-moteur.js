// Le Faux Cousin : les règles, sans affichage. Chaque geste d'un joueur est un petit évènement partagé ; l'état de la partie se recalcule partout à l'identique, même si les évènements arrivent en retard ou dans le désordre.
// Évènements : pret {m, v} · go {m, g, L} · mot {m, r, w} (r = 1, 2, ou 3 pour le mot de duel) · avis {m, r, v: {joueur: 'ok' | 'ko'}} · vote {m, n, s} · essai {m, w} · passe {m, e, q} · bilan {m, ...}
// Tous les gestes portent le numéro du protocole. Un téléphone resté sur une ancienne version n'est jamais compté comme joueur : c'est ainsi que deux personnes recevaient des mots sans rapport.
export const PROTO = 2;
export const MIN = 3, TOURS = 2, PATIENCE = 12 * 36e5;
export const net = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim();
const colle = s => net(s).replace(/ /g, '');
// Générateur à graine : tirage équitable, identique sur tous les téléphones.
export function graine(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } let a = h >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const melange = (L, r) => { const T = [...L]; for (let i = T.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [T[i], T[j]] = [T[j], T[i]]; } return T; };
// L'imposteur est tiré au sort à chaque manche, sans mémoire : le même peut revenir. L'ordre de jeu est tiré à part, donc il peut parler à n'importe quelle place.
export function donne(g, L) { const J = [...L].sort(), a = graine(g + '|qui'), b = graine(g + '|ordre'); return { imp: J[Math.floor(a() * J.length)], ordre: melange(J, b) }; }
// Le duo est tiré une seule fois, par la personne qui lance, puis écrit en toutes lettres dans la partie : tous les téléphones lisent exactement les mêmes mots.
export function tirerDuo(P, vus = [], hasard = Math.random) { const cle = p => p.a.x + '~' + p.b.x; let L = P.filter(p => !vus.slice(-Math.floor(P.length * .8)).includes(cle(p))); if (!L.length) L = P; const p = L[Math.floor(hasard() * L.length)], z = hasard() < .5; return { c: cle(p), fam: z ? p.b : p.a, imp: z ? p.a : p.b, j: p.j }; }
const motOk = w => !!w && typeof w.x === 'string' && typeof w.m === 'string' && !!w.m && w.x !== ''; export const duoOk = D => !!D && motOk(D.fam) && motOk(D.imp) && D.fam.x !== D.imp.x;
// Le duo de la manche : le mot de la famille et celui de l'intrus. Personne ne sait lequel il a, l'intrus non plus.
export const duo = S => S.D ? { fam: { a: [], z: [], s: '', ...S.D.fam }, imp: { a: [], z: [], s: '', ...S.D.imp }, j: S.D.j || '' } : null;
export const jumeaux = (x, y) => sansArticle(x.m) === sansArticle(y.m);
export const devine = (w, D) => { if (!jumeaux(D.fam, D.imp)) return memeMot(w, D.fam) && sansArticle(w) !== sansArticle(D.imp.m); const base = net(D.fam.m).split(' '), L = net(w).split(' ').filter(x => x.length > 2 && !base.includes(x)), dit = (Z, x) => Z.flatMap(z => net(z).split(' ')).some(z => z.length > 2 && (z === x || x.length > 4 && ecart(z, x) < 2)); return L.some(x => dit(D.fam.z, x)) && !L.some(x => dit(D.imp.z, x)); };
// Distance d'édition, pour accepter une faute de frappe dans la dernière chance.
function ecart(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
const sansArticle = s => net(s).replace(/^(?:(?:le|la|les|l|un|une|des|du|de|d) )+/, '').replace(/ /g, '');
export function memeMot(x, M) { const a = sansArticle(x); return !!a && [M.m, ...(M.a || [])].some(y => { const b = sansArticle(y); return a === b || a === b + 's' || a + 's' === b || b.length > 5 && ecart(a, b) <= (b.length > 8 ? 2 : 1); }); }
// Un mot proposé est-il acceptable ? On ne compare qu'au mot du joueur : rien ne doit laisser deviner à l'intrus qu'il en est un.
export function verifier(w, S, moi, M) { const t = String(w || '').trim().replace(/\s+/g, ' '); if (!t) return 'Écrivez un mot.'; if (/\s/.test(t)) return 'Un seul mot. Avec un trait d\'union, ça compte : arc-en-ciel.'; if (t.length < 2) return 'Un peu court.'; if (t.length > 22) return 'Trop long : 22 lettres au plus.'; if (!/^[\p{L}\p{N}'’-]+$/u.test(t)) return 'Des lettres seulement.'; if (Object.entries(S.mots).some(([c, x]) => x && +c.slice(c.lastIndexOf('|') + 1) <= (S.revele || 0) && colle(x.w) === colle(t))) return 'Déjà dit. Trouvez-en un autre.';
  { const a = colle(t), P = [M.m, ...(M.a || [])].flatMap(y => net(y).split(' ')).filter(y => y.length > 3); if (memeMot(t, M) || P.some(y => a === y || a.length > 3 && (a.startsWith(y) || y.startsWith(a)))) return 'Trop proche de ton mot.'; } return ''; }
// E : [{ id, par, t, j }]. now : l'heure, pour savoir si on peut passer le tour de quelqu'un.
export function lire(E, now = Date.now()) {
  let recent = 0; const vieux = new Map(), P = new Map(), man = m => { if (!P.has(m)) P.set(m, { m, pret: {}, go: null, mot: {}, avis: {}, vote: {}, essai: null, passe: {}, bilan: null }); return P.get(m); }, avant = (x, y) => x.t - y.t || (x.id < y.id ? -1 : 1);
  for (const e of [...E].sort(avant)) { const j = e.j, m = +j?.m; if (j?.p > PROTO) recent = 1; if (!j || !(m > 0) || j.p !== PROTO) { if (j?.k === 'pret' && !(j.p >= PROTO)) { if (j.v) vieux.set(e.par, e.t); else vieux.delete(e.par); } continue; } vieux.delete(e.par); const M = man(m);
    if (j.k === 'pret') M.pret[e.par] = j.v ? e.t : 0; else if (j.k === 'go') { if (!M.go && Array.isArray(j.L) && new Set(j.L).size >= MIN && duoOk(j.D)) M.go = { ...j, L: [...new Set(j.L.map(String))], par: e.par, t: e.t }; } else if (j.k === 'mot') { const c = e.par + '|' + (+j.r); M.mot[c] ||= { w: String(j.w || '').slice(0, 24), t: e.t }; } else if (j.k === 'avis') { const v = {}; for (const [k, x] of Object.entries(j.v || {})) if ((x === 'ok' || x === 'ko') && k !== e.par) v[k] = x; (M.avis[+j.r] ||= {})[e.par] ||= { v, t: e.t }; } else if (j.k === 'vote') (M.vote[+j.n || 1] ||= {})[e.par] ||= { s: String(j.s), t: e.t }; else if (j.k === 'essai') M.essai ||= { w: String(j.w || '').slice(0, 40), t: e.t, par: e.par }; else if (j.k === 'passe') M.passe[j.e + '|' + j.q] ||= { t: e.t, par: e.par }; else if (j.k === 'bilan') M.bilan ||= { ...j, t: e.t }; }
  const fini = [], score = {}, vus = [], plus = (k, n) => { score[k] = (score[k] || 0) + n; }; let cours = null;
  for (const m of [...P.keys()].sort((a, b) => a - b)) { const M = P.get(m); let S; if (M.bilan) S = { m, etape: 'fin', imp: M.bilan.imp, D: M.bilan.D, accuse: M.bilan.accuse, gagne: M.bilan.gagne, pts: M.bilan.pts || {}, joueurs: Object.keys(M.bilan.pts || {}), t: M.bilan.t, court: true }; else if (M.go) S = manche(M, now); else continue; if (S.D?.c) vus.push(S.D.c); if (S.etape === 'fin') { fini.push(S); for (const [k, n] of Object.entries(S.pts)) plus(k, n); } else { cours = S; break; } }
  const n = cours ? cours.m : (fini.at(-1)?.m || 0) + 1, S = P.get(cours ? n + 1 : n), prets = Object.entries(S?.pret || {}).filter(x => x[1]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  return { cours, derniere: fini.at(-1) || null, fini, score, prochaine: cours ? n + 1 : n, prets, vus, recent, vieux: [...vieux].filter(x => now - x[1] < 6 * 36e5).map(x => x[0]) };
}
// Une manche : chacun écrit son mot à son tour, en secret ; quand tout le monde a écrit, les mots sont dévoilés et chacun dit qui lui paraît louche ou des nôtres ; on recommence ; puis vote secret. À égalité, les accusés donnent un dernier mot et on revote entre eux.
function manche(M, now) {
  const d = donne(M.go.g, M.go.L), O = d.ordre, S = { m: M.m, joueurs: O, ordre: O, imp: d.imp, D: M.go.D, mots: {}, avis: {}, votes: {}, revele: 0, duel: null, t0: M.go.t, lanceur: M.go.par }; let depuis = M.go.t;
  const arret = (etape, x) => Object.assign(S, { etape, depuis, lent: now - depuis > PATIENCE }, x), pas = (e, k) => M.passe[e + '|' + k];
  const ecrire = (r, L, etape) => { for (const k of L) { const c = k + '|' + r, p = pas('mot' + r, k); S.mots[c] = M.mot[c] || (p ? { w: '', saut: 1, t: p.t } : null); if (!S.mots[c]) { arret(etape, { tour: r, a: k, fait: L.indexOf(k) }); return 1; } depuis = Math.max(depuis, S.mots[c].t); } S.revele = r; return 0; };
  const tous = (Z, e, bon) => { const R = {}; let t = depuis; for (const k of O) { const x = Z?.[k], p = pas(e, k); if (x && bon(x, k)) R[k] = x; else if (p) R[k] = { s: '', v: {}, saut: 1, t: p.t }; if (R[k]) t = Math.max(t, R[k].t); } depuis = t; return [R, O.filter(k => !R[k])]; };
  for (let r = 1; r <= TOURS; r++) { if (ecrire(r, O, 'mots')) return S; const [A, reste] = tous(M.avis[r], 'avis' + r, () => 1); S.avis[r] = A; if (reste.length) return arret('avis', { tour: r, reste }); }
  let cibles = O; for (let n = 1; n <= 2; n++) { S.n = n; S.cibles = cibles; const [V, reste] = tous(M.vote[n], 'vote' + n, (x, k) => x.s !== k && cibles.includes(x.s)); S.votes = V; if (reste.length) return arret('vote', { reste }); const N = {}; for (const v of Object.values(V)) if (v.s) N[v.s] = (N[v.s] || 0) + 1; const mx = Math.max(0, ...Object.values(N)), tete = O.filter(k => mx && N[k] === mx); S.voix = N; S.accuse = tete.length === 1 ? tete[0] : null; if (S.accuse || n === 2 || !tete.length) break; S.duel = cibles = tete; if (ecrire(3, tete, 'duel')) return S; }
  S.pris = S.accuse === d.imp;
  if (S.pris) { const p = pas('essai', d.imp), x = M.essai?.par === d.imp ? M.essai : null; if (!x && !p) return arret('essai', {}); S.essai = x?.w || ''; S.devine = !!x && devine(x.w, duo(S)); depuis = (x || p).t; }
  S.gagne = S.pris && !S.devine ? 'famille' : 'cousin'; S.etape = 'fin'; S.t = depuis; S.pts = Object.fromEntries(O.map(k => [k, k === d.imp ? S.gagne === 'cousin' ? 3 : 0 : S.gagne === 'famille' ? 2 : 0])); return S;
}
// À qui la partie attend-elle quelque chose ?
export const attendus = S => !S ? [] : S.etape === 'mots' || S.etape === 'duel' ? [S.a] : S.etape === 'vote' || S.etape === 'avis' ? S.reste : S.etape === 'essai' ? [S.imp] : [];
export const ETAPES = ['Ta carte', 'Premier mot', 'Deuxième mot', 'Le vote', 'Le verdict'];
export const etapeN = S => !S ? -1 : S.etape === 'mots' || S.etape === 'avis' ? S.tour : S.etape === 'vote' || S.etape === 'duel' ? 3 : 4;
// Nom de l'étape à passer pour quelqu'un qui tarde trop.
export const cleEtape = S => S.etape === 'mots' || S.etape === 'duel' ? 'mot' + S.tour : S.etape === 'avis' ? 'avis' + S.tour : S.etape === 'vote' ? 'vote' + S.n : S.etape;
export const fichier = x => net(x.x ?? x).replace(/ /g, '-');
