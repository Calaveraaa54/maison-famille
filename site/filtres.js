// Tous les filtres au même endroit : une règle par filtre, la même pour la liste, la carte et les nombres affichés à côté de chaque choix.
// Règle commune : une valeur que l'annonce ne donne pas ne passe jamais un filtre qui la demande. Deux valeurs annoncées (« 3 ou 4 chambres ») : la plus favorable suffit, la carte montre les deux.
import { surLbc } from './melange.js?v=143';
const n0 = v => +v || 0, haut = (f, k) => Math.max(f?.[k + 'Haut'] || 0, f?.[k] || 0), oui = (a, id) => (a.criteres || []).some(c => c.id === id && c.etat === 'oui');
export const prixDe = a => a.couts?.prix ? a.couts.prix + (a.couts.agence && (a.couts.frais === 1 || a.couts.frais?.etat === 'ensus') ? a.couts.agence : 0) : null;
export const travauxDe = a => a.travaux?.bas != null && a.travaux.haut != null ? (a.travaux.bas + a.travaux.haut) / 2 : null;
export const routeDe = a => a.trajets?.length ? Math.max(...a.trajets) : null;
export const baisseDe = a => { const H = a.histo || []; return H.length > 1 && H.at(-1)[1] < H[0][1] ? H[0][1] - H.at(-1)[1] : 0; };
// La règle de la famille, élargie le 31 décembre 2026 : jusqu'à 4 h 50 de route pour chacun des trois foyers. Vérifié sur 9 280 communes : au-delà des départements suivis et du nord de la Dordogne, aucune ne convient aux trois.
// Le filtre « Trajet le plus long » permet de resserrer jusqu'à 4 h, ou d'élargir au-delà de 4 h 50 : les maisons plus loin reviennent alors, avec leur vrai temps de route.
export const PLUS_LOIN = [310, 330, 360, 9999];
export const TRAJET_MAX = 290, ZONE = { nord: 46.28, sud: 45.32, ouest: 2.45, est: 3.72 }, dureeH = m => `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`;
let limite = TRAJET_MAX; export const limiteRoute = () => limite; const LONG = /^Trajet trop long/;
export function reglerTrajets(D, max = limite) { limite = max; const zone = a => a.lat <= ZONE.nord && a.lat >= ZONE.sud && a.lon >= ZONE.ouest && a.lon <= ZONE.est, S = D.criteres || {}; D.zone = ZONE; let n = 0;
  for (const a of D.annonces) { a.zone = zone(a); const t = routeDe(a); if (t == null) continue; const R = a.redhibitoires || [], long = R.some(x => LONG.test(x)), autres = R.filter(x => !LONG.test(x)), avis = autres.length ? 'ecartee' : a.note >= (S.seuilPepite || 80) ? 'pepite' : a.note >= (S.seuilEtudier || 65) ? 'etudier' : 'moyenne';
    if (t > max) { if (!long) { a.redhibitoires = [...R, `Trajet trop long (${dureeH(t)} pour le plus loin)`]; if (a.avis !== 'ecartee') n++; a.avis = 'ecartee'; } } else if (long) { a.redhibitoires = autres; a.avis = avis; } }
  if (D.resume) { const V = D.annonces, r = D.resume; r.etudier = V.filter(a => a.avis === 'etudier').length; r.pepites = V.filter(a => a.avis === 'pepite').length; if (n) r.raisonsEcart = { ...r.raisonsEcart, 'Trajet trop long': (r.raisonsEcart?.['Trajet trop long'] || 0) + n }; } return n; }
// Une annonce Leboncoin ne donne pas ses temps de route : on prend ceux de la maison connue la plus proche, à moins de 8 km.
export function routeVoisine(a, L) { if (a.trajets?.length || !a.lat) return a; let m = 64, t = null; for (const b of L) { if (!b.trajets?.length || !b.lat) continue; const x = (b.lat - a.lat) * 111, y = (b.lon - a.lon) * 77, d = x * x + y * y; if (d < m) { m = d; t = b.trajets; } } if (t) a.trajets = t; const r = routeDe(a); if (r > limite && a.o?.par === 'leboncoin') { a.redhibitoires = [...(a.redhibitoires || []), `Trajet trop long (${dureeH(r)} pour le plus loin)`]; a.avis = 'ecartee'; } return a; }
const mitoyenne = a => (a.redhibitoires || []).includes('Maison mitoyenne') || a.ciel?.s && a.ciel.c === 'oui';
export const joursDe = a => a.o?.t ? (Date.now() - a.o.t) / 864e5 : a.age && !a.age.inconnu ? a.age.jours : null;
// Les cases à cocher : chacune dit exactement ce qu'elle vérifie.
let dejaOuverte = () => false; export const reglerVues = f => { dejaOuverte = f; };
export const CASES = {
  jamais: a => !dejaOuverte(a.id),
  espace: a => oui(a, 'espace'), combles: a => !!a.faits?.combles, rdc: a => oui(a, 'rdc'),
  dependance: a => oui(a, 'dependance'), calme: a => oui(a, 'calme'), trajet: a => oui(a, 'trajet'),
  isolement: a => a.ciel?.s && a.ciel.v != null ? a.ciel.v >= 50 && (oui(a, 'isolement') || a.ciel.v >= 100) : oui(a, 'isolement') || !!a.ciel?.s && a.ciel.v == null,
  seule: a => !mitoyenne(a) && (!!a.faits?.seule || !!a.ciel?.s && a.ciel.c === 'non'),
  visavis: a => !!a.faits?.visavis && !(a.ciel?.s && a.ciel.v != null && a.ciel.v < 25),
  pepite: a => a.avis === 'pepite', baisse: a => baisseDe(a) > 0, photos: a => (a.photos || []).length > 1 || !!a.o?.photo
};
// Un choix, une règle. v est toujours la valeur du bouton touché.
export const REGLES = {
  prix: (a, v) => { const p = prixDe(a); return p != null && p <= +v; },
  ch: (a, v) => haut(a.faits, 'chambres') >= +v, surf: (a, v) => haut(a.faits, 'surface') >= +v, terrain: (a, v) => haut(a.faits, 'terrain') >= +v,
  trav: (a, v) => { const t = travauxDe(a); return t != null && t <= +v; }, route: (a, v) => { const t = routeDe(a); return +v >= 9000 || t != null && t <= +v; },
  dpe: (a, v) => /^[A-G]$/.test(a.faits?.dpe || '') && a.faits.dpe <= v,
  zone: (a, v) => String(v).split(',').some(z => z === 'z' ? !!a.zone : String(a.dep) === z),
  age: (a, v) => { const j = joursDe(a); return j != null && (+v < 0 ? j >= -v : j <= +v); },
  site: (a, v, o) => o.sites(a).has(v)
};
export const VIDE = { prix: '0', ch: '0', terrain: '0', surf: '0', trav: '0', route: '0', dpe: '', zone: '', age: '0', site: '', crit: '' };
export const actif = (k, v) => v != null && String(v) !== '' && String(v) !== '0' && String(v) !== VIDE[k];
export const cases = X => String(X.crit || '').split(',').filter(k => CASES[k]);
// Ce qui recale une maison : la liste des filtres qu'elle ne passe pas. Vide = elle est affichée. On s'arrête à deux : au-delà, enlever un seul filtre ne suffit plus.
export function recales(a, X, o) {
  const R = []; if (!o.vue(a, X.avis)) R.push('avis');
  for (const k in REGLES) if (actif(k, X[k]) && !REGLES[k](a, X[k], o)) { R.push(k); if (R.length > 1) return R; }
  for (const c of cases(X)) if (!CASES[c](a)) { R.push('crit:' + c); if (R.length > 1) return R; }
  if (o.texte && !o.texte(a)) R.push('mot'); return R;
}
export const filtrer = (L, X, o) => L.filter(a => !recales(a, X, o).length);
// Le nombre de maisons derrière chaque bouton, calculé avec les mêmes règles que la liste : le chiffre annoncé est toujours celui qu'on obtient.
export function compter(L, X, o, choix) {
  const N = { total: 0, sans: {}, v: {} }, plus = (k, v) => { (N.v[k] ??= {})[v] = (N.v[k][v] || 0) + 1; };
  for (const a of L) {
    const R = recales(a, X, o); if (R.length > 1) continue; const seul = R[0]; if (!seul) N.total++; else N.sans[seul] = (N.sans[seul] || 0) + 1;
    for (const k in choix) { if (k === 'site' || seul && seul !== k) continue; for (const v of choix[k]) if (k === 'avis' ? o.vue(a, v) : !actif(k, v) || REGLES[k](a, v, o)) plus(k, v); }
    if (!seul || seul === 'site') for (const s of o.sites(a)) plus('site', s); if (!seul || seul === 'site') plus('site', '');
    if (!seul || seul.startsWith('crit:')) for (const c in CASES) if ((!seul || seul === 'crit:' + c) && CASES[c](a)) plus('crit', c);
  }
  return N;
}
// Les filtres gardés d'une visite à l'autre : une valeur qui n'existe plus est oubliée au lieu de vider la liste en silence.
export function propre(f, choix) {
  const X = { ...f }; if (X.avis === 'pepite') { X.avis = 'bon'; X.crit = [...new Set([...cases(X), 'pepite'])].join(','); } if (!X.f2 && String(X.prix) === '150000') X.prix = '0';
  for (const k in choix) if (k !== 'avis' && actif(k, X[k])) { const V = choix[k].map(String), G = String(X[k]).split(',').filter(v => V.includes(v)); X[k] = G.length ? G.join(',') : VIDE[k]; }
  for (const k in VIDE) X[k] = String(X[k] ?? VIDE[k]); X.crit = cases(X).join(','); if (!['bon', 'neuf', 'fav', 'visite', 'tout', 'ecartee'].includes(X.avis)) X.avis = 'bon'; X.f2 = 1; return X;
}
export { surLbc };
