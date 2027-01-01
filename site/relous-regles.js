// Les règles de « La nuit des relous », version dessinée au pixel : héros, relous, lieux, manches. Rien que des chiffres, testés à part. Une unité : un pixel du jeu (20 pixels = 1 mètre).
import { DONS, appliquer, donDe } from './relous-dons.js?v=135'; export * from './relous-dons.js?v=135';
// g : dessin du tir. cad : tirs par seconde. deg : dégâts. v : vitesse. port : portée. ty : couleur de la compétence (soin, attaque, garde, tour).
export const HEROS = [
  { k: 'aventure', n: 'L\'Aventurière', s: 'f', arme: 'Canon scié', d: 'Quatre plombs à la fois. Redoutable de près.', cl: 'attaque', role: 'Attaque', prix: 0, pv: 105, vit: 76, t: { g: 'plomb', cad: 1.15, deg: 6.2, v: 300, port: 96, nb: 4, ev: .15, pousse: 26, son: 'fusil', vs: .42 }, po: { k: 'feu', n: 'Feu d\'artifice', d: 'Une fusée explose là où ils sont le plus serrés.', cd: 16, i: 'fusee', ty: 'attaque' } },
  { k: 'swat', n: 'Le Discret', s: 'm', arme: 'Mitraillette', d: 'Tire vite et droit. Simple et sûr.', cl: 'attaque', role: 'Attaque', prix: 0, pv: 100, vit: 74, t: { g: 'balle', cad: 4, deg: 5.2, v: 330, port: 132, disp: .05, son: 'pm', vs: .2 }, po: { k: 'tour', n: 'Tourelle', d: 'Une tourelle tire toute seule pendant dix secondes.', cd: 24, i: 'tourelle', ty: 'attaque' } },
  { k: 'cheffe', n: 'La Cheffe', s: 'f', arme: 'Couteaux', d: 'Ses couteaux traversent, et elle nourrit l\'équipe.', cl: 'soutien', role: 'Soutien', prix: 0, pv: 98, vit: 75, t: { g: 'couteau', cad: 2.2, deg: 9, v: 260, port: 124, perce: 1, son: 'lame', vs: .26 }, po: { k: 'plat', n: 'Table ouverte', d: 'Un plat chaud soigne l\'équipe autour. Les relous s\'arrêtent pour le sentir.', cd: 26, i: 'plat', ty: 'soin' } },
  { k: 'pompier', n: 'Le Pompier', s: 'm', arme: 'Lance à eau', d: 'L\'eau ralentit et repousse tout le monde.', cl: 'defense', role: 'Défense', prix: 0, pv: 125, vit: 68, t: { g: 'eau', cad: 8, deg: 2.5, v: 210, port: 100, disp: .09, pousse: 9, gel: .2, son: 'eau', vs: .12 }, po: { k: 'mousse', n: 'Grand nettoyage', d: 'Une vague de mousse repousse et ralentit tout le monde.', cd: 18, i: 'vague', ty: 'tour' } },
  { k: 'bucheron', n: 'Le Trappeur', s: 'm', arme: 'Haches', d: 'Sa hache traverse tout et lui revient.', cl: 'defense', role: 'Défense', prix: 0, pv: 122, vit: 69, t: { g: 'hache', cad: 1, deg: 14, v: 170, port: 108, perce: 99, retour: 1, pousse: 14, son: 'hache', vs: .36 }, po: { k: 'fort', n: 'Fortin', d: 'Une vraie palissade de rondins se dresse autour de toi.', cd: 28, i: 'fort', ty: 'garde' } },
  { k: 'dj', n: 'Le DJ', s: 'm', arme: 'Vinyles', d: 'Ses disques rebondissent d\'un relou à l\'autre.', cl: 'soutien', role: 'Soutien', prix: 350, pv: 100, vit: 76, t: { g: 'vinyle', cad: 1.6, deg: 9.5, v: 220, port: 128, ric: 2, son: 'disque', vs: .28 }, po: { k: 'boule', n: 'Boule à facettes', d: 'Ils arrêtent tout pour danser.', cd: 25, i: 'boule', ty: 'tour' } },
  { k: 'joueuse', n: 'La Joueuse', s: 'f', arme: 'Rayon chercheur', d: 'Ses tirs trouvent leur cible tout seuls.', cl: 'attaque', role: 'Attaque', prix: 700, pv: 92, vit: 80, t: { g: 'laser', cad: 2.4, deg: 8, v: 190, port: 146, disp: .2, guide: 6, son: 'rayon', vs: .2 }, po: { k: 'lent', n: 'Pause', d: 'Le temps ralentit pour eux, pas pour vous.', cd: 24, i: 'pause', ty: 'tour' } },
  { k: 'videur', n: 'Le Videur', s: 'm', arme: 'Poings', d: 'Il frappe de près, encaisse, et pousse tout le monde.', cl: 'defense', role: 'Défense', prix: 500, pv: 142, vit: 74, t: { g: 'poing', cad: 2, deg: 10, v: 280, port: 84, perce: 3, pousse: 30, son: 'hache', vs: .3 }, po: { k: 'garde', n: 'Personne n\'entre', d: 'Toute l\'équipe autour bloque les deux prochains coups.', cd: 24, i: 'bouclier', ty: 'garde' } },
  { k: 'docteure', n: 'La Docteure', s: 'f', arme: 'Seringues', d: 'Ses piqûres empoisonnent, et elle relève les copains.', cl: 'soutien', role: 'Soutien', prix: 1100, pv: 98, vit: 75, t: { g: 'seringue', cad: 2, deg: 6, v: 270, port: 130, poison: 4, son: 'piqure', vs: .24 }, po: { k: 'choc', n: 'Défibrillateur', d: 'Relève les copains, soigne l\'équipe et sonne les relous autour.', cd: 30, i: 'coeur', ty: 'soin' } }
];
// Trois façons de jouer. Une équipe qui a les trois tient bien plus longtemps.
export const CLASSES = { attaque: ['Attaque', 'Frappe fort. +6 % de coups critiques.'], defense: ['Défense', 'Encaisse. Chaque coup reçu fait moins mal.'], soutien: ['Soutien', 'Soigne ceux qui restent près de lui.'] };
// Les animaux : on les gagne en pleine partie, comme amélioration. Ils suivent jusqu'à la fin.
export const AMIS = [
  { k: 'chien', g: 'chien', n: 'Pistache', d: 'Il mord tout ce qui approche.', fait: 'mord', deg: 5, cd: .7, son: 'r-chien' },
  { k: 'oie', g: 'oie', n: 'Colette', d: 'Elle court ramasser les pièces et l\'expérience.', fait: 'ramasse', deg: 0, cd: 1, son: 'r-oie' },
  { k: 'chevre', g: 'chevre', n: 'Biquette', d: 'Elle fonce et fait valser les relous.', fait: 'fonce', deg: 9, cd: 1.5, son: 'r-chevre' },
  { k: 'pingouin', g: 'pingouin', n: 'Glaçon', d: 'Ses coups ralentissent fort.', fait: 'gele', deg: 5, cd: .9, prix: 700, son: 'r-oie2' }];
// g : dessin. pv, v : vitesse, deg, r : rayon, w : première manche, p : poids du tirage, lieux, ia : comportement. Chaque relou annonce son coup : qui bouge n'est pas touché.
export const RELOUS = {
  v: { n: 'Le Voisin', g: 'voisin', mot: 'voisin', ia: 'pied', pv: 15, v: 30, deg: 8, r: 8, w: 1, p: 10, lieux: [0] },
  n: { n: 'Le Nain de jardin', g: 'nain', mot: 'nain', ia: 'tir', pv: 13, v: 26, deg: 7, r: 7, w: 2, p: 4, lieux: [0], dist: 105, tir: { g: 'pioche', v: 78, cd: 3.2 } },
  j: { n: 'Le Joggeur', g: 'joggeur', mot: 'joggeur', ia: 'pied', pv: 11, v: 54, deg: 6, r: 7, w: 2, p: 4, lieux: [0, 2] },
  p: { n: 'Le Péteur', g: 'peteur', mot: 'pet', ia: 'gaz', pv: 30, v: 25, deg: 5, r: 10, w: 3, p: 3, lieux: [0, 3], max: 3 },
  d: { n: 'Le Chien', g: 'chien', mot: 'chien', ia: 'bond', pv: 11, v: 50, deg: 7, r: 7, w: 4, p: 4, lieux: [0, 1], groupe: [2, 3] },
  o: { n: 'L\'Oie', g: 'oie', mot: 'oie', ia: 'pied', pv: 12, v: 46, deg: 6, r: 7, w: 1, p: 8, lieux: [1], groupe: [3, 4] },
  c: { n: 'Le Cochon', g: 'cochon', mot: 'cochon', ia: 'pied', pv: 44, v: 27, deg: 11, r: 11, w: 1, p: 6, lieux: [1] },
  h: { n: 'La Chèvre', g: 'chevre', mot: 'chevre', ia: 'charge', pv: 26, v: 32, deg: 12, r: 9, w: 1, p: 5, lieux: [1, 4] },
  e: { n: 'L\'Épouvantail', g: 'epouvantail', mot: 'epouvantail', ia: 'tir', pv: 24, v: 22, deg: 8, r: 8, w: 1, p: 4, lieux: [1], dist: 120, tir: { g: 'paille', v: 84, cd: 3, nb: 3, ev: .28 } },
  V: { n: 'La Vache', g: 'vache', mot: 'vache', ia: 'charge', pv: 105, v: 22, deg: 16, r: 15, w: 9, p: 2, lieux: [1], max: 3 },
  t: { n: 'Le Touriste', g: 'touriste', mot: 'touriste', ia: 'tir', pv: 30, v: 26, deg: 8, r: 9, w: 1, p: 6, lieux: [2], dist: 110, tir: { g: 'tong', v: 88, cd: 2.8 } },
  k: { n: 'Le Crabe', g: 'crabe', mot: 'crabe', ia: 'crabe', pv: 24, v: 40, deg: 8, r: 9, w: 1, p: 8, lieux: [2] },
  m: { n: 'La Mouette', g: 'mouette', mot: 'mouette', ia: 'pique', pv: 12, v: 52, deg: 9, r: 8, w: 1, p: 5, lieux: [2, 4], vol: 1 },
  i: { n: 'L\'Influenceuse', g: 'influenceuse', mot: 'selfie', ia: 'tir', pv: 26, v: 28, deg: 6, r: 8, w: 1, p: 3, lieux: [0, 2], min: 6, dist: 120, tir: { g: 'flash', v: 120, cd: 3.4, nb: 1 }, max: 3 },
  a: { n: 'Le Campeur', g: 'campeur', mot: 'campeur', ia: 'pied', pv: 34, v: 31, deg: 10, r: 9, w: 1, p: 8, lieux: [3] },
  C: { n: 'Le Champignon', g: 'champignon', mot: 'champignon', ia: 'boum', pv: 20, v: 34, deg: 16, r: 9, w: 1, p: 5, lieux: [3] },
  q: { n: 'Le Moustique', g: 'moustique', mot: 'moustique', ia: 'zig', pv: 7, v: 58, deg: 4, r: 5, w: 1, p: 6, lieux: [3], groupe: [3, 5], vol: 1 },
  s: { n: 'Le Sanglier', g: 'sanglier', mot: 'cochon', ia: 'charge', pv: 62, v: 30, deg: 15, r: 12, w: 1, p: 3, lieux: [3] },
  b: { n: 'Le Bonhomme de neige', g: 'bonhomme', mot: 'bonhomme', ia: 'tir', pv: 36, v: 24, deg: 9, r: 10, w: 1, p: 7, lieux: [4], dist: 115, tir: { g: 'neige', v: 92, cd: 2.6 } },
  g: { n: 'Le Pingouin', g: 'pingouin', mot: 'pingouin', ia: 'charge', pv: 22, v: 34, deg: 9, r: 8, w: 1, p: 9, lieux: [4], groupe: [2, 4] },
  M: { n: 'La Merguez', g: 'merguez', mot: 'merguez', ia: 'boum', pv: 24, v: 46, deg: 18, r: 8, w: 1, p: 8, lieux: [5] },
  l: { n: 'La Flaque de lave', g: 'slime', mot: 'lave', ia: 'scinde', pv: 48, v: 28, deg: 10, r: 9, w: 1, p: 7, lieux: [5] },
  L: { n: 'La Petite flaque', g: 'slime', mot: 'lave', ia: 'pied', pv: 15, v: 42, deg: 6, r: 6, w: 99, p: 0, lieux: [], ech: .7 },
  1: { n: 'Monsieur Tondeuse', g: 'tondeuse', mot: 'tondeuse', mini: 1, pv: 300, v: 30, deg: 16, r: 16, at: ['charge', 'eventail'], pr: 'motte' },
  2: { n: 'Le Roi des nains', g: 'roinain', mot: 'nain', mini: 1, pv: 340, v: 26, deg: 15, r: 15, at: ['appel', 'pluie'], pr: 'pioche', app: 'n' },
  3: { n: 'Le Coach', g: 'coach', mot: 'coach', mini: 1, pv: 360, v: 38, deg: 15, r: 14, at: ['charge', 'eventail'], pr: 'ballon' },
  4: { n: 'La Star des vacances', g: 'selfie', mot: 'selfie', mini: 1, pv: 380, v: 30, deg: 13, r: 14, at: ['anneau', 'eventail'], pr: 'flash' },
  A: { n: 'La Vache du siècle', g: 'vachesiecle', mot: 'vache', chef: 1, pv: 900, v: 27, deg: 20, r: 24, at: ['charge', 'onde', 'pluie', 'anneau'], pr: 'lait' },
  B: { n: 'Le Coq du village', g: 'coq', mot: 'coq', chef: 1, pv: 950, v: 34, deg: 19, r: 22, at: ['saut', 'eventail', 'onde', 'appel'], pr: 'oeuf', app: 'o' },
  D: { n: 'Le Crabe de la plage', g: 'crabegeant', mot: 'crabe', chef: 1, pv: 1050, v: 32, deg: 19, r: 26, at: ['charge', 'anneau', 'pluie', 'appel'], pr: 'coco', app: 'k' },
  E: { n: 'Le Vieux Chêne', g: 'arbre', mot: 'chene', chef: 1, pv: 1200, v: 20, deg: 20, r: 20, at: ['racines', 'eventail', 'appel', 'onde'], pr: 'gland', app: 'C' },
  F: { n: 'Le Yéti', g: 'yeti', mot: 'yeti', chef: 1, pv: 1200, v: 33, deg: 21, r: 22, at: ['saut', 'eventail', 'charge', 'pluie'], pr: 'neige' },
  G: { n: 'Le Barbecue infernal', g: 'barbecue', mot: 'barbecue', chef: 1, pv: 1350, v: 28, deg: 22, r: 22, at: ['anneau', 'pluie', 'appel', 'racines'], pr: 'braise', app: 'M' }
};
// Six lieux, cinq manches chacun. À la troisième, un petit chef ; à la cinquième, le chef du lieu. Puis on recommence, en plus corsé.
export const LIEUX = [
  { k: 'lotissement', n: 'Le lotissement', mini: '1', chef: 'B' }, { k: 'ferme', n: 'La ferme', mini: '2', chef: 'A' }, { k: 'plage', n: 'La plage', mini: '4', chef: 'D' },
  { k: 'foret', n: 'Le camping', mini: '3', chef: 'E' }, { k: 'glacier', n: 'La montagne', mini: '3', chef: 'F' }, { k: 'volcan', n: 'Le volcan', mini: '4', chef: 'G' }];
export const lieuDe = w => Math.floor((w - 1) / 5) % LIEUX.length, tourDe = w => Math.floor((w - 1) / 30), rang = w => (w - 1) % 5 + 1, chefDe = w => rang(w) === 5 ? LIEUX[lieuDe(w)].chef : '', miniDe = w => rang(w) === 3 ? LIEUX[lieuDe(w)].mini : '';
// Une manche : combien de relous, à quel rythme, combien en même temps. n : le nombre de joueurs.
export const manche = (w, n = 1) => { const N = Math.max(1, Math.min(8, n)), c = chefDe(w), m = miniDe(w), k = .5 + .5 * N, u = w - 1; return { total: Math.round((11 + 3.3 * w - .026 * w * w) * k * (c ? .55 : m ? .75 : 1)), debit: (.78 + .085 * w) * k, max: Math.round(Math.min(90, (11 + 1.9 * w) * (.55 + .45 * N))), pv: (1 + .13 * u + .0105 * u * u) * (1 + .12 * (N - 1)), pvc: (.5 + .1 * w + .0035 * u * u) * (.35 + .65 * N), degc: Math.min(1.1, .55 + .04 * w) + Math.max(0, w - 12) * .035, deg: .82 + .05 * u + .0006 * u * u, vit: Math.min(1.34, 1 + .012 * u), elite: w > 2 ? Math.min(.24, .03 + .009 * w) : 0, chef: c, mini: m }; };
export const tirage = (w, al = Math.random, vivants = {}) => { const l = lieuDe(w), L = Object.entries(RELOUS).filter(([k, e]) => e.p && e.lieux.includes(l) && (l ? rang(w) : w) >= (l && e.w > 5 ? 0 : e.w) && w >= (e.min || 0) && !(e.max && (vivants[k] || 0) >= e.max)); let z = al() * L.reduce((s, x) => s + x[1].p, 0); for (const [k, e] of L) if ((z -= e.p) <= 0) return k; return L[0][0]; };
// L'arme se choisit à part : le héros garde son allure, sa classe et son pouvoir, et prend l'arme qu'il veut.
export const ARMES = HEROS.map(z => ({ k: z.k, n: z.arme, t: z.t, d: { aventure: 'Redoutable de près', swat: 'Tire vite et droit', cheffe: 'Traverse les rangs', pompier: 'Ralentit et repousse', bucheron: 'Traverse et revient', dj: 'Rebondit sur eux', joueuse: 'Trouve sa cible', videur: 'Cogne et repousse', docteure: 'Empoisonne' }[z.k] })), armeDe = k => ARMES.find(a => a.k === k) || ARMES[0];
export const base = (H, perm = {}, t = H.t) => { const p = k => perm[k] || 0; return { deg: t.deg * (1 + .03 * p('force')), cad: t.cad * (1 + .02 * p('cadence')), vit: H.vit * (1 + .01 * p('vitesse')), pv: H.pv + 4 * p('vie'), arm: p('armure') * .3, regen: .05 * p('regen'), crit: .03 + .01 * p('chance'), aim: 34 * (1 + .1 * p('aimant')), nb: t.nb || 1, dos: 0, cotes: 0, perce: t.perce || 0, ric: t.ric || 0, feu: 0, gel: t.gel || 0, elec: 0, boum: 0, taille: 1, pousse: t.pousse || 7, port: t.port, volk: 0, esq: 0, poules: 0, chien: 0, oie: 0, chevre: 0, pingouin: 0, ail: 0, claq: 0, para: 0, coc: 0, vies: 0, poison: t.poison || 0 }; };
// Chaque héros progresse quand on le joue : dix niveaux, un petit plus à chaque fois.
export const NMAX = 10, xpNiv = n => 60 + n * 45, niveauDe = xp => { let n = 1, r = xp || 0; while (n < NMAX && r >= xpNiv(n)) { r -= xpNiv(n); n++; } return { n, r, b: n >= NMAX ? 0 : xpNiv(n) }; }, prixNiv = n => 40 + n * 40, xpPartie = s => Math.round(s.k * .35 + s.w * 9 + (s.chefs || 0) * 15);
export const calcul = (H, perm = {}, dons = {}, dv, T = H.t) => { const s = base(H, perm, T), nv = (perm.niv || 1) - 1; s.pv = Math.round(s.pv * (1 + .02 * nv)); s.deg *= 1 + .02 * nv; s.pcd = H.po.cd * (1 - .015 * nv); if (H.cl === 'attaque') s.crit += .06; if (H.cl === 'defense') s.arm += 1.2; return appliquer(s, dons, dv); };
export const avantApres = (H, perm, dons, dv, c, T = H.t) => { const d = donDe(c.k, H), a = d.x(calcul(H, perm, dons, dv, T)), n = { ...dons, [c.k]: (dons[c.k] || 0) + 1 }, v = { ...dv, [c.k]: (dv[c.k] || 0) + d.v[c.r] }, b = d.x(calcul(H, perm, n, v, T)); return { a: String(a[0]), b: String(b[0]), u: b[1] }; };
export const PERM = { force: ['Muscles', '+3 % de dégâts'], cadence: ['Réflexes', '+2 % de cadence'], vie: ['Santé', '+4 points de vie'], vitesse: ['Jambes', '+1 % de vitesse'], armure: ['Peau dure', '−0,3 dégât reçu'], regen: ['Bonne nuit', '+0,05 vie par seconde'], chance: ['Chance', '+1 % de coups critiques'], aimant: ['Grandes poches', '+10 % d\'attraction'], pieces: ['Radin', '+6 % de pièces'] }, PMAX = 12, prixPerm = n => Math.round(25 * Math.pow(1.42, n) / 5) * 5;
export const pieces = (s, perm = {}) => Math.round((s.k / 5 + s.w * 7 + s.chefs * 25 + s.or) * (1 + .06 * (perm.pieces || 0)));
export const score = s => Math.round(s.pts + (s.w - 1) * 150);
// Qui a porté la partie ? Dégâts, relous battus, copains relevés, temps debout.
export const impact = L => { const S = k => Math.max(1, L.reduce((a, x) => a + (x[k] || 0), 0)), D = S('d'), K = S('n'), R = S('r'), T = Math.max(1, ...L.map(x => x.t || 0)), a = L.some(x => x.r); const P = L.map(x => ({ ...x, i: .5 * (x.d || 0) / D + .28 * (x.n || 0) / K + (a ? .12 : 0) * (x.r || 0) / R + .1 * (x.t || 0) / T / L.length })), s = P.reduce((q, x) => q + x.i, 0) || 1; return P.map(x => ({ ...x, i: Math.round(100 * x.i / s) })).sort((x, y) => y.i - x.i); };
