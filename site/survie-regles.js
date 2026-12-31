// Les règles de « La nuit des relous » : héros, relous, améliorations, manches. Rien que des chiffres, testés à part.
export const HEROS = [
  { k: 'aventure', c: 'h_Female_Adult_04', n: 'L\'Aventurière', arme: 'Canon scié', s: 'f', d: 'A fait le tour du monde. Règle les conflits de près, par quatre plombs à la fois.', prix: 0, po: { k: 'feu', n: 'Feu d\'artifice', d: 'Une fusée retombe là où ils sont le plus serrés.', cd: 15, i: 'explosion' }, pv: 122, vit: 5.26, t: { g: 'plomb', cad: 1.25, deg: 11, v: 24, port: 7.6, disp: .05, nb: 4, ev: .13, pousse: 2.6, son: 'fusil', vs: .5, hs: 1 } },
  { k: 'swat', c: 'h_Police_Male_02', n: 'Le Discret', arme: 'Pistolet-mitrailleur', s: 'm', d: 'Entre par la fenêtre, même quand la porte est ouverte. Tire vite et droit.', prix: 0, po: { k: 'tour', n: 'Tourelle', d: 'Pose une tourelle qui tire toute seule pendant dix secondes.', cd: 22, i: 'tourelle' }, pv: 115, vit: 5.04, t: { g: 'balle', cad: 4.2, deg: 10, v: 27, port: 11.5, disp: .045, son: 'pm', vs: .26, hs: 1 } },
  { k: 'cheffe', c: 'h_Chef_Female_01', n: 'La Cheffe', arme: 'Couteaux de cuisine', s: 'f', d: 'Ne supporte pas qu\'on touche à son plat. Ses couteaux traversent deux relous.', prix: 0, po: { k: 'plat', n: 'Table ouverte', d: 'Un bon plat chaud : toute l\'équipe autour récupère de la vie.', cd: 24, i: 'soin' }, pv: 110, vit: 5.15, t: { g: 'couteau', cad: 2.7, deg: 15, v: 21, port: 10.5, disp: .03, perce: 1, son: 'lame', vs: .32, hs: 1, lance: 1 } },
  { k: 'pompier', c: 'h_Fire_Male_01', n: 'Le Pompier', arme: 'Lance à eau', s: 'm', d: 'Éteint les disputes. L\'eau ralentit et repousse tout le monde.', prix: 0, po: { k: 'mousse', n: 'Grand nettoyage', d: 'Une vague de mousse repousse et ralentit tout le monde.', cd: 17, i: 'vague' }, pv: 145, vit: 4.7, t: { g: 'eau', cad: 10, deg: 3.7, v: 17, port: 8.6, disp: .09, pousse: .75, gel: .3, son: 'eau', vs: .16, hs: 1, ec: .16 } },
  { k: 'bucheron', c: 'h_Delivery_Male_01', n: 'Le Bûcheron', arme: 'Haches', s: 'm', d: 'Parle peu, coupe beaucoup. Sa hache traverse tout et lui revient.', prix: 0, po: { k: 'fort', n: 'Fortin', d: 'Un cercle de rondins les bloque, jusqu\'à ce qu\'ils le cassent.', cd: 26, i: 'fort' }, pv: 138, vit: 4.76, t: { g: 'hache', cad: 1.15, deg: 32, v: 14, port: 9, disp: .02, perce: 99, retour: 1, pousse: 1.4, son: 'hache', vs: .42, hs: 1, lance: 1 } },
  { k: 'dj', c: 'h_Male_Adult_04', n: 'Le DJ', arme: 'Vinyles', s: 'm', d: 'Ses disques rebondissent d\'un relou à l\'autre. Il ne prend pas les demandes.', prix: 350, po: { k: 'boule', n: 'Boule à facettes', d: 'Ils arrêtent tout pour danser. L\'équipe tire plus vite.', cd: 24, i: 'boule' }, pv: 115, vit: 5.26, t: { g: 'vinyle', cad: 1.9, deg: 16, v: 17, port: 11, disp: .03, ric: 2, son: 'disque', vs: .34, hs: 1, lance: 1 } },
  { k: 'joueuse', c: 'h_Female_Adult_12', n: 'La Joueuse', arme: 'Rayon à tête chercheuse', s: 'f', d: 'A fini ce jeu avant qu\'il existe. Ses tirs trouvent leur cible tout seuls.', prix: 700, po: { k: 'lent', n: 'Pause', d: 'Le temps ralentit pour eux, pas pour vous.', cd: 23, i: 'pause' }, pv: 105, vit: 5.6, t: { g: 'laser', cad: 2.7, deg: 13, v: 15, port: 12.5, disp: .2, guide: 7, son: 'rayon', vs: .26, hs: 1 } },
  { k: 'docteure', c: 'h_Medical_Female_02', n: 'La Docteure', arme: 'Seringues', s: 'f', d: 'Ça ne fera pas mal du tout. Ses piqûres empoisonnent, et la soignent un peu.', prix: 1100, po: { k: 'choc', n: 'Défibrillateur', d: 'Relève les copains au sol et soigne l\'équipe d\'un coup.', cd: 28, i: 'choc' }, pv: 110, vit: 5.15, t: { g: 'seringue', cad: 2.5, deg: 9, v: 22, port: 11, disp: .03, poison: 9, vol: .035, son: 'piqure', vs: .3, hs: 1, lance: 1 } }
];
// c : corps possibles. pv, v (vitesse), deg, xp, r (rayon). w : première manche. p : poids dans le tirage.
export const RELOUS = {
  m: { n: 'Le Voisin', c: ['z_Male_Adult_03', 'z_Female_Adult_09', 'z_Male_Adult_07', 'z_Female_Adult_01'], g: ['m_vite', 'f_abime', 'm_drole2', 'f_blesse'], gv: [1.5, 1.3, 1.22, 1.15], li: '#8fb4ff', pr: ['cadeau', 'bouteille'], pv: 23, v: 1.7, deg: 8, xp: 1, r: .38, w: 1, p: 10 },
  c: { n: 'Le Joggeur', c: ['z_Sports_Male_04', 'z_Male_Adult_10'], g: ['m_fonce', 'm_court'], gv: [5.8, 3.1], li: '#ff8a2a', pv: 15, v: 3.9, deg: 7, xp: 1, r: .34, w: 2, p: 5 },
  p: { n: 'Le Péteur', c: ['z_Business_Male_07'], g: ['m_drole2'], gv: [1.22], li: '#b7ff3a', pv: 36, v: 1.8, deg: 6, xp: 2, r: .46, w: 2, p: 3, groupe: [3, 5], ech: 1.04 },
  l: { n: 'La Bigleuse', c: ['z_Business_Female_02'], g: ['f_marche'], gv: [1.3], li: '#5fe8ff', pr: ['lunettes'], pv: 28, v: 1.8, deg: 9, xp: 2, r: .36, w: 3, p: 3, dist: 7.5 },
  d: { n: 'Le Chien', c: ['z_Dog'], g: ['chien'], gv: [1], an: 1, li: '#ff4a3a', pv: 14, v: 4.5, deg: 6, xp: 1, r: .4, w: 4, p: 2.6, groupe: [3, 6] },
  x: { n: 'Le Goinfre', c: ['z_Business_Male_04'], g: ['m_courtdrole'], gv: [3.5], li: '#ff5a3a', pr: ['burger'], pv: 44, v: 2.8, deg: 26, xp: 3, r: .5, w: 5, p: 2.4, ech: 1.02 },
  t: { n: 'La Chanteuse', c: ['z_Female_Party_01'], g: ['f_danse2'], gv: [1], li: '#ff5fd0', pr: ['micro'], pv: 95, v: 1.1, deg: 5, xp: 5, r: .38, w: 4, p: 1.2, max: 2 },
  g: { n: 'Le Bricoleur du dimanche', c: ['z_Construction_Male_01'], g: ['m_marche'], gv: [1.4], li: '#ffc23a', pr: ['perceuse'], pv: 190, v: 1.55, deg: 18, xp: 6, r: .62, w: 6, p: 1.5, ech: 1.32, masse: 5 },
  r: { n: 'Le Râleur', c: ['z_Male_Adult_05'], g: ['m_rale'], gv: [1], li: '#ff7a3a', pr: ['mega'], pv: 70, v: 1.25, deg: 6, xp: 4, r: .4, w: 7, p: 1.2, max: 3 },
  o: { n: 'L\'Oie', c: ['a_Bird_Goose_White_01'], g: ['oie'], gv: [1], an: 1, li: '#ffffff', pv: 12, v: 3.6, deg: 5, xp: 1, r: .34, w: 3, p: 3, groupe: [4, 7], ech: 1.25, lieu: 'glacier' },
  k: { n: 'La Chèvre', c: ['a_Goat_White_01'], g: ['chevre'], gv: [1], an: 1, li: '#ffd9a0', pv: 60, v: 2.3, deg: 17, xp: 3, r: .5, w: 5, p: 2.2, ech: 1.15, masse: 2.5, charge: { m: 9, el: .75, v: 12, d: .75, rep: 3.2 }, lieu: 'volcan' },
  q: { n: 'Le Cochon', c: ['a_Pig_Pink_01'], g: ['cochon'], gv: [1], an: 1, li: '#ff8fb0', pv: 120, v: 2.6, deg: 12, xp: 5, r: .6, w: 4, p: 1.3, max: 2, ech: 1.15, masse: 3, lieu: 'ferme' },
  v: { n: 'La Vache', c: ['a_Cow_Brown_01'], g: ['vache'], gv: [1], an: 1, li: '#ff3a2a', pv: 340, v: 1.5, deg: 28, xp: 9, r: .95, w: 8, p: 1, max: 3, ech: 1.15, masse: 12, charge: { m: 11, el: 1.05, v: 14, d: 1.05, rep: 4.4 }, lieu: 'ferme' },
  1: { n: 'Le Gendre idéal', c: ['z_Male_Adult_07'], g: ['m_vite'], gv: [1.5], li: '#6fa8ff', pr: ['cadeau'], pv: 420, v: 1.9, deg: 16, xp: 16, r: .62, w: 99, p: 0, ech: 1.5, masse: 9, mini: 1 },
  2: { n: 'Le Coach', c: ['z_Sports_Male_04'], g: ['m_fonce'], gv: [5.8], li: '#ff8a1a', pr: ['sifflet'], pv: 520, v: 3.3, deg: 18, xp: 18, r: .6, w: 99, p: 0, ech: 1.45, masse: 8, mini: 1, charge: { m: 12, el: .7, v: 17, d: .8, rep: 2.6 } },
  3: { n: 'Le Chef de chantier', c: ['z_Construction_Male_01'], g: ['m_marche'], gv: [1.4], li: '#ffb81a', pr: ['perceuse'], pv: 700, v: 1.7, deg: 22, xp: 22, r: .75, w: 99, p: 0, ech: 1.75, masse: 16, mini: 1 },
  Z: { n: 'Le Coq du village', c: ['a_Bird_Rooster_Brown_01'], g: ['coq'], gv: [1], an: 1, li: '#ff6a2a', pv: 1500, v: 2.2, deg: 24, xp: 60, r: 1.2, w: 99, p: 0, ech: 6.2, masse: 45, chef: 1 },
  V: { n: 'La Vache du siècle', c: ['a_Cow_Brown_01'], g: ['vache'], gv: [1], an: 1, li: '#ff2a1a', pv: 2300, v: 1.8, deg: 34, xp: 80, r: 1.9, w: 99, p: 0, ech: 2.9, masse: 90, chef: 1, charge: { m: 16, el: 1.1, v: 17, d: 1.3, rep: 3.4 } },
  B: { n: 'Le Contrôleur', c: ['z_Business_Male_01'], g: ['m_marche'], gv: [1.4], li: '#ff3a3a', pr: ['casquette'], pv: 1000, v: 1.8, deg: 24, xp: 45, r: 1.0, w: 99, p: 0, ech: 2.15, masse: 40, chef: 1 },
  C: { n: 'Le Voisin du dessus', c: ['z_Gardener_Male_01'], g: ['m_marche'], gv: [1.4], li: '#ffb040', pr: ['balai'], pv: 1900, v: 1.6, deg: 30, xp: 60, r: 1.15, w: 99, p: 0, ech: 2.5, masse: 60, chef: 1 },
  D: { n: 'La Diva', c: ['z_Female_Party_01'], g: ['f_marche'], gv: [1.3], li: '#ff4fd0', pr: ['micro', 'couronne'], pv: 2600, v: 1.7, deg: 22, xp: 70, r: 1.0, w: 99, p: 0, ech: 2.3, masse: 50, chef: 1 }
};
export const CHEFS = ['B', 'Z', 'C', 'V', 'D'], chefDe = w => w % 5 ? '' : CHEFS[(w / 5 - 1) % 5], MINIS = ['1', '2', '3'], miniDe = w => w % 5 === 3 || w > 10 && w % 5 === 1 ? MINIS[Math.floor((w - 1) / 5) % 3] : '';
export const manche = (w, n = 1) => { const N = Math.max(1, n); return { duree: Math.min(48, 25 + w * 1.8), debit: (2.9 + .6 * w + .022 * w * w) * (.62 + .38 * N), max: Math.min(110, Math.round((20 + 7 * w) * (.7 + .3 * N))), pv: Math.pow(1 + .15 * (w - 1), 1.32) * (1 + .5 * (N - 1)), deg: 1 + .055 * (w - 1), vit: Math.min(1.42, 1 + .017 * (w - 1)), chef: chefDe(w) }; };
export const tirage = (w, al = Math.random, vivants = {}, lieu = '') => { const L = Object.entries(RELOUS).filter(([k, e]) => e.p && w >= e.w && !(e.max && (vivants[k] || 0) >= e.max + Math.floor(w / 12))).map(([k, e]) => [k, e.p * Math.min(1, .45 + .3 * (w - e.w)) * (k === 'm' ? Math.max(.35, 1 - w * .035) : 1) * (lieu && e.lieu === lieu ? 2.6 : 1)]); let z = al() * L.reduce((s, x) => s + x[1], 0); for (const [k, p] of L) if ((z -= p) <= 0) return k; return 'm'; };
export const besoin = niv => Math.round(2 + niv * 4 + niv * niv * .62);
// Améliorations pendant la partie. m : niveau maximum. f(s) : effet sur les chiffres du héros.
export const DONS = {
  cadence: { n: 'Doigt nerveux', d: 'Tu tires 15 % plus vite.', i: 'cadence', m: 6, f: s => { s.cad *= 1.15; } },
  degats: { n: 'Café serré', d: '+18 % de dégâts sur tout.', i: 'force', m: 6, f: s => { s.deg *= 1.18; } },
  double: { n: 'Pourquoi un seul ?', d: 'Un projectile de plus à chaque tir.', i: 'double', m: 4, rare: 1, f: s => { s.nb++; s.deg *= .84; } },
  arriere: { n: 'Yeux dans le dos', d: 'Tu tires aussi derrière toi.', i: 'arriere', m: 2, f: s => { s.dos++; } },
  cotes: { n: 'Tout le monde y a droit', d: 'Deux tirs de plus, sur les côtés.', i: 'cotes', m: 2, rare: 1, f: s => { s.cotes++; } },
  perce: { n: 'Pardon, je passe', d: 'Tes tirs traversent un relou de plus.', i: 'perce', m: 4, f: s => { s.perce++; } },
  ricochet: { n: 'Retour à l\'envoyeur', d: 'Tes tirs rebondissent sur un relou de plus.', i: 'ricochet', m: 4, f: s => { s.ric++; } },
  critique: { n: 'En plein dans le mille', d: '+8 % de chances de faire triple dégâts.', i: 'critique', m: 5, f: s => { s.crit += .08; } },
  feu: { n: 'Sauce piquante', d: 'Tes tirs mettent le feu.', i: 'feu', m: 4, f: s => { s.feu += 9; } },
  glace: { n: 'Froid de canard', d: 'Tes tirs gèlent les pieds. Tout le monde ralentit.', i: 'glace', m: 3, f: s => { s.gel = Math.min(.7, s.gel + .22); } },
  foudre: { n: 'Rallonge électrique', d: 'Un tir sur cinq saute sur trois relous.', i: 'foudre', m: 4, f: s => { s.elec++; } },
  boum: { n: 'Pétard mouillé', d: 'Tes tirs explosent un peu à l\'arrivée.', i: 'boum', m: 4, rare: 1, f: s => { s.boum += .75; } },
  taille: { n: 'Très gros calibre', d: 'Projectiles plus gros, qui poussent plus fort.', i: 'taille', m: 3, f: s => { s.taille *= 1.3; s.pousse += .7; s.deg *= 1.06; } },
  portee: { n: 'Lunettes neuves', d: '+18 % de portée.', i: 'portee', m: 3, f: s => { s.port *= 1.18; } },
  vitesse: { n: 'Chaussures de course', d: '+9 % de vitesse.', i: 'vitesse', m: 5, f: s => { s.vit *= 1.09; } },
  vie: { n: 'Deuxième assiette', d: '+25 points de vie, et tu en récupères autant.', i: 'vie', m: 6, f: s => { s.pv += 25; }, tout: 25 },
  armure: { n: 'Doudoune', d: 'Tu encaisses 2 dégâts de moins à chaque coup.', i: 'armure', m: 5, f: s => { s.arm += 2; } },
  regen: { n: 'Soupe de légumes', d: 'Tu récupères 1 point de vie par seconde.', i: 'regen', m: 4, f: s => { s.regen += 1; } },
  vol: { n: 'Bon appétit', d: 'Chaque relou battu te rend un peu de vie.', i: 'vol', m: 3, f: s => { s.volk += 1; } },
  aimant: { n: 'Poches magnétiques', d: 'Tu attires l\'expérience de bien plus loin.', i: 'aimant', m: 3, f: s => { s.aim *= 1.5; } },
  esquive: { n: 'Pas vu, pas pris', d: '8 % de chances d\'éviter un coup.', i: 'esquive', m: 4, f: s => { s.esq += .08; } },
  poules: { n: 'Poule de garde', d: 'Une poule te suit et attaque tout ce qui bouge.', i: 'poules', m: 4, rare: 1, f: s => { s.poules++; } },
  ail: { n: 'Haleine à l\'ail', d: 'Tout ce qui t\'approche souffre.', i: 'ail', m: 5, f: s => { s.ail++; } },
  claquettes: { n: 'Claquettes volantes', d: 'Des claquettes tournent autour de toi. Elles claquent.', i: 'claquettes', m: 5, f: s => { s.claq++; } },
  parapluie: { n: 'Parapluie', d: 'Bloque un coup entier, puis se rouvre.', i: 'parapluie', m: 3, f: s => { s.para++; } },
  cocotte: { n: 'Cocotte-minute', d: 'Toutes les six secondes, une cocotte explose dans la foule.', i: 'cocotte', m: 5, rare: 1, f: s => { s.coc++; } },
  secondevie: { n: 'Encore cinq minutes', d: 'Quand tu tombes, tu te relèves une fois.', i: 'secondevie', m: 1, rare: 1, f: s => { s.vies++; } }
};
export const base = (H, perm = {}) => { const t = H.t, p = k => perm[k] || 0; return { deg: t.deg * (1 + .04 * p('force')), cad: t.cad * (1 + .03 * p('cadence')), vit: H.vit * (1 + .018 * p('vitesse')), pv: H.pv + 7 * p('vie'), arm: p('armure') * .7, regen: .12 * p('regen'), crit: .04 + .015 * p('chance'), aim: 1.7 * (1 + .12 * p('aimant')), nb: t.nb || 1, dos: 0, cotes: 0, perce: t.perce || 0, ric: t.ric || 0, feu: 0, gel: t.gel || 0, elec: 0, boum: 0, taille: 1, pousse: t.pousse || .5, port: t.port, volk: 0, vol: t.vol || 0, esq: 0, poules: 0, ail: 0, claq: 0, para: 0, coc: 0, vies: 0, poison: t.poison || 0 }; };
// Chaque héros progresse quand on le joue : dix niveaux, un petit plus à chaque fois, le même pour tous.
export const NMAX = 10, xpNiv = n => 60 + n * 45, niveauDe = xp => { let n = 1, r = xp || 0; while (n < NMAX && r >= xpNiv(n)) { r -= xpNiv(n); n++; } return { n, r, b: n >= NMAX ? 0 : xpNiv(n) }; }, prixNiv = n => 40 + n * 40, xpPartie = s => Math.round(s.k * .35 + s.w * 9 + (s.chefs || 0) * 15);
export const calcul = (H, perm, dons) => { const s = base(H, perm), nv = (perm.niv || 1) - 1; s.pv = Math.round(s.pv * (1 + .03 * nv)); s.deg *= 1 + .03 * nv; s.pcd = H.po.cd * (1 - .025 * nv); for (const [k, n] of Object.entries(dons)) for (let i = 0; i < n; i++) DONS[k].f(s); return s; };
export const choisir = (dons, al = Math.random, n = 3) => { const L = Object.keys(DONS).filter(k => (dons[k] || 0) < DONS[k].m), R = []; while (R.length < n && L.length) { const P = L.map(k => (DONS[k].rare ? .55 : 1) * (dons[k] ? 1.35 : 1)); let z = al() * P.reduce((a, b) => a + b, 0), i = 0; while (i < L.length - 1 && (z -= P[i]) > 0) i++; R.push(L.splice(i, 1)[0]); } return R; };
// Le vestiaire : ce qu'on achète avec ses pièces, pour toujours.
export const PERM = { force: ['Muscles', '+4 % de dégâts'], cadence: ['Réflexes', '+3 % de cadence'], vie: ['Santé', '+7 points de vie'], vitesse: ['Jambes', '+1,8 % de vitesse'], armure: ['Peau dure', '−0,7 dégât reçu'], regen: ['Bonne nuit de sommeil', '+0,12 vie par seconde'], chance: ['Chance', '+1,5 % de coups critiques'], aimant: ['Grandes poches', '+12 % d\'attraction'], pieces: ['Radin', '+6 % de pièces'] }, PMAX = 12, prixPerm = n => Math.round(25 * Math.pow(1.42, n) / 5) * 5;
export const pieces = (s, perm = {}) => Math.round((s.k / 5 + s.w * 7 + s.chefs * 25 + s.or) * (1 + .06 * (perm.pieces || 0)));
export const score = s => Math.round(s.pts + (s.w - 1) * 150);
// Qui a porté la partie ? Dégâts, relous battus, copains relevés, temps debout, moins les bêtises.
export const impact = L => { const S = k => Math.max(1, L.reduce((a, x) => a + (x[k] || 0), 0)), D = S('d'), K = S('n'), R = S('r'), T = Math.max(1, ...L.map(x => x.t || 0)), a = L.some(x => x.r); const P = L.map(x => ({ ...x, i: .5 * (x.d || 0) / D + .28 * (x.n || 0) / K + (a ? .12 : 0) * (x.r || 0) / R + .1 * (x.t || 0) / T / L.length })), s = P.reduce((q, x) => q + x.i, 0) || 1; return P.map(x => ({ ...x, i: Math.round(100 * x.i / s) })).sort((x, y) => y.i - x.i); };
