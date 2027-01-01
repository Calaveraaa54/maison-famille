// « Les cinq portes » : toutes les règles, sans rien d'affiché. Cinq mondes, des salles, des monstres qui se battent chacun à sa façon, des armes à débloquer.
// Une salle : 11 cases sur 17, toujours entière à l'écran. 16 points par case.
export const CO = 11, LI = 17, TC = 16, LW = CO * TC, LH = LI * TC;
export const hasard = g => { let a = (g >>> 0) || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
// ---- Les mondes ----
export const MONDES = [
  { k: 'herbe', n: 'Le potager', d: 'Les légumes se rebiffent.', salles: 5, pause: [3], boss: 'potiron', f: 1, L: ['limasse', 'gobelin', 'graine', 'mousse', 'belier'], c: '#79b152' },
  { k: 'cave', n: 'La cave', d: 'Personne n\'est descendu depuis 1962.', salles: 6, pause: [3], boss: 'colosse', f: 1.75, L: ['marmot', 'zombie', 'os', 'boueux', 'hache', 'gobelin'], c: '#b0929c' },
  { k: 'glace', n: 'La glacière', d: 'Le sol est froid, l\'accueil aussi.', salles: 7, pause: [3, 5], boss: 'ogre', f: 2.7, L: ['gele', 'esprit', 'apothicaire', 'os', 'limace', 'belier'], c: '#8fdcff' },
  { k: 'forge', n: 'La chaufferie', d: 'Quelqu\'un a monté le thermostat.', salles: 8, pause: [3, 6], boss: 'braise', f: 3, L: ['diablotin', 'cracheur', 'bombeur', 'chaman', 'hache', 'zombie'], c: '#ff8a3a' },
  { k: 'ombre', n: 'Le grenier des ombres', d: 'Ne demande pas ce qu\'il y a dans les malles.', salles: 10, pause: [3, 6, 8], boss: 'dame', f: 3.9, L: ['ombre', 'sorciere', 'gardien', 'esprit', 'bombeur', 'apothicaire', 'cracheur'], c: '#b58cff' }
];
// ---- Les héros : un petit plus chacun, facile à retenir. porte : le nombre de mondes finis pour l'avoir. ----
export const HEROS = [
  { k: 'chevalier', g: ['knight_f', 'knight_m'], n: ['La Chevalière', 'Le Chevalier'], d: 'Cinq cœurs au lieu de quatre.', co: 5, v: 1, porte: 0 },
  { k: 'elfe', g: ['elf_f', 'elf_m'], n: ['L\'Elfe', 'L\'Elfe'], d: 'Court 15 % plus vite.', co: 4, v: 1.15, porte: 0 },
  { k: 'mage', g: ['wizzard_f', 'wizzard_m'], n: ['La Mage', 'Le Mage'], d: 'Frappe 20 % plus fort.', co: 4, v: 1, deg: 1.2, porte: 0 },
  { k: 'nain', g: ['dwarf_f', 'dwarf_m'], n: ['La Naine', 'Le Nain'], d: 'Commence avec des projectiles plus gros, qui repoussent.', co: 4, v: .96, don: 'geant', porte: 1 },
  { k: 'lezard', g: ['lizard_f', 'lizard_m'], n: ['La Lézarde', 'Le Lézard'], d: 'Évite un coup sur six.', co: 4, v: 1.05, esq: .16, porte: 2 },
  { k: 'citrouille', g: ['pumpkin_dude', 'pumpkin_dude'], n: ['La Citrouille', 'La Citrouille'], d: 'Explose quand on la touche.', co: 4, v: 1, epine: 1, porte: 3 },
  { k: 'docteur', g: ['doc', 'doc'], n: ['La Docteure', 'Le Docteur'], d: 'Trouve deux fois plus de cœurs.', co: 4, v: 1, coeur: 2, porte: 4 },
  { k: 'ange', g: ['angel', 'angel'], n: ['L\'Ange', 'L\'Ange'], d: 'Se relève une fois par partie.', co: 4, v: 1.05, vie: 1, porte: 5 }
];
// ---- Les armes. cad : tirs par seconde, deg : dégâts d'un tir, v : vitesse. ouvre : [monde, salle] à finir pour l'avoir. ----
export const ARMES = [
  { k: 'couteau', g: 'a_knife', n: 'Couteaux', d: 'Rapides, tout droit.', ty: 'droit', cad: 3, deg: 9, v: 260, r: 4, son: 'r-lame', ouvre: null },
  { k: 'arc', g: 'a_bow_2', p: 'a_arrow', n: 'Arc', d: 'Lent, précis, traverse un monstre.', ty: 'droit', cad: 1.5, deg: 19, v: 330, r: 4, perce: 1, son: 'whoosh-1', ouvre: null },
  { k: 'hachette', g: 'a_throwing_axe', n: 'Hachette', d: 'Tourne sur elle-même et revient.', ty: 'retour', cad: 1.25, deg: 13, v: 210, r: 7, perce: 99, tour: 1, son: 'r-hache', ouvre: [0, 3] },
  { k: 'baton', g: 'a_green_magic_staff', n: 'Bâton vert', d: 'Ses boules suivent leur cible.', ty: 'guide', cad: 1.9, deg: 13, v: 165, r: 5, b: '#9dff6a', son: 'magic-1', ouvre: [0, 5] },
  { k: 'lance', g: 'a_spear', n: 'Lance', d: 'Traverse tout, même les murs.', ty: 'droit', cad: 1.05, deg: 23, v: 300, r: 5, perce: 99, mur: 1, son: 'whoosh-2', ouvre: [1, 3] },
  { k: 'marteau', g: 'a_big_hammer', n: 'Marteau', d: 'Très lent, très lourd. Sonne et repousse.', ty: 'droit', cad: .8, deg: 46, v: 190, r: 10, tour: 1, pousse: 34, sonne: .5, perce: 1, son: 'r-hache', ouvre: [1, 6] },
  { k: 'laser', g: 'a_red_magic_staff', n: 'Bâton rouge', d: 'Un rayon instantané qui traverse la salle.', ty: 'laser', cad: 1, deg: 24, v: 0, r: 5, b: '#ff5a4a', son: 'r-rayon', ouvre: [2, 4] },
  { k: 'bombe', g: 'bomb_f0', n: 'Bombes', d: 'Passent par-dessus les murs et explosent.', ty: 'cloche', cad: .95, deg: 27, v: 150, r: 6, zone: 30, son: 'whoosh-2', ouvre: [2, 7] },
  { k: 'katana', g: 'a_katana', n: 'Katana', d: 'Deux lames tournent autour de toi, et il tranche au loin.', ty: 'vague', cad: 1.5, deg: 15, v: 240, r: 10, perce: 3, lames: 2, b: '#cdf3ff', son: 'r-lame', ouvre: [3, 5] },
  { k: 'foudre', g: 'a_red_gem_sword', n: 'Épée d\'orage', d: 'Son éclair saute d\'un monstre à l\'autre.', ty: 'eclair', cad: 1.35, deg: 17, v: 0, r: 5, ric: 3, b: '#9fe8ff', son: 'electric-1', ouvre: [3, 8] },
  { k: 'geante', g: 'a_anime_sword', n: 'Épée géante', d: 'Un croissant large comme la salle.', ty: 'vague', cad: .9, deg: 36, v: 210, r: 19, perce: 99, b: '#ffe27a', son: 'r-hache', ouvre: [4, 10] }
];
export const NIVMAX = 10, prixArme = n => Math.round(60 * n * (1 + n * .35)), forceArme = n => 1 + .07 * (n - 1);
// ---- Les améliorations : une après chaque salle. m : combien de fois, x : rare (salles spéciales et chefs). ----
export const DONS = {
  fleche: { n: 'Un tir de plus', i: 'i_fleches', d: 'Devant toi, côte à côte.', m: 3, x: 1, f: s => { s.nb++; s.kd *= .84; } },
  cote: { n: 'Tirs sur les côtés', i: 'i_cote', d: 'Un à gauche, un à droite.', m: 2, f: s => { s.cote++; } },
  dos: { n: 'Tir dans le dos', i: 'i_dos', d: 'Personne ne te surprend.', m: 2, f: s => { s.dos++; } },
  force: { n: 'Plus fort', i: 'a_double_axe', d: '+20 % de dégâts.', m: 8, f: s => { s.pd += .2; } },
  vite: { n: 'Plus vite', i: 'i_vite', d: '+16 % de vitesse de tir.', m: 8, f: s => { s.pc += .16; } },
  crit: { n: 'Dans le mille', i: 'i_cible', d: 'Un tir sur sept fait double dégâts.', m: 4, f: s => { s.crit += .14; } },
  rebond: { n: 'Rebond', i: 'i_rebond', d: 'Tes tirs rebondissent deux fois sur les murs.', m: 1, f: s => { s.rebond += 2; } },
  ricochet: { n: 'Ricochet', i: 'i_ricochet', d: 'Tes tirs sautent sur un autre monstre.', m: 2, x: 1, f: s => { s.ric += 2; } },
  perce: { n: 'Perçant', i: 'a_spear', d: 'Tes tirs traversent un monstre de plus.', m: 3, f: s => { s.perce++; } },
  mur: { n: 'Passe-muraille', i: 'i_mur', d: 'Tes tirs traversent les murs.', m: 1, x: 1, f: s => { s.mur = 1; } },
  geant: { n: 'Plus gros', i: 'a_mace', d: 'Tirs 35 % plus gros, qui repoussent.', m: 3, f: s => { s.taille += .35; s.pousse += 8; s.pd += .06; } },
  feu: { n: 'Feu', i: 'i_feu', d: 'Tes tirs brûlent deux secondes.', m: 2, f: s => { s.feu++; } },
  gel: { n: 'Gel', i: 'i_gel', d: 'Tes tirs ralentissent, et gèlent parfois.', m: 2, f: s => { s.gel++; } },
  foudre: { n: 'Orage', i: 'i_foudre', d: 'Un tir sur cinq frappe aussi les voisins.', m: 3, f: s => { s.orage++; } },
  poison: { n: 'Poison', i: 'i_poison', d: 'Dégâts lents, mais longtemps.', m: 2, f: s => { s.poison++; } },
  lame: { n: 'Lames tournantes', i: 'a_duel_sword', d: 'Une lame tourne autour de toi.', m: 4, f: s => { s.lames++; } },
  bouclier: { n: 'Boucliers', i: 'i_bouclier', d: 'Un bouclier tourne et arrête les tirs.', m: 3, x: 1, f: s => { s.boucl++; } },
  botte: { n: 'Bottes légères', i: 'i_botte', d: '+10 % de vitesse de course.', m: 3, f: s => { s.pv += .1; } },
  sangfroid: { n: 'Sang-froid', i: 'i_loupe', d: '+40 % de dégâts quand tu ne bouges pas.', m: 2, f: s => { s.fixe += .4; } },
  bombe: { n: 'Ça éclabousse', i: 'bomb_f0', d: 'Un monstre battu explose.', m: 2, f: s => { s.boum++; } },
  chef: { n: 'Casse-chef', i: 'i_crane', d: '+35 % de dégâts sur les chefs.', m: 2, f: s => { s.chef += .35; } },
  fee: { n: 'Petite fée', i: 'i_ange', d: 'Elle vole près de toi et tire aussi.', m: 2, x: 1, f: s => { s.fee++; } },
  coeur: { n: 'Un cœur de plus', i: 'ui_heart_full', d: 'Un cœur en plus, tout neuf.', m: 3, x: 1, f: () => { }, tout: 'coeur' },
  soin: { n: 'Potion', i: 'flask_big_red', d: 'Te rend un cœur et demi.', m: 9, f: () => { }, tout: 'soin' }
};
// Ce que vaut un héros avec son arme et ses améliorations.
export function calcul(H, A, niv = 1, dons = {}) {
  const s = { nb: 1, kd: 1, cote: 0, dos: 0, pd: 0, pc: 0, pv: 0, crit: .04, rebond: 0, ric: A.ric || 0, perce: A.perce || 0, mur: A.mur || 0, taille: 1, pousse: A.pousse || 6, feu: 0, gel: 0, orage: 0, poison: 0, lames: A.lames || 0, boucl: 0, fixe: 0, boum: 0, chef: 0, fee: 0 };
  if (H.don) DONS[H.don].f(s); for (const [k, n] of Object.entries(dons)) for (let i = 0; i < n; i++) DONS[k]?.f(s);
  s.deg = A.deg * forceArme(niv) * (H.deg || 1) * (1 + s.pd) * s.kd; s.cad = A.cad * (1 + s.pc); s.vit = 82 * H.v * (1 + s.pv); return s; }
export const utile = (k, A, e) => !(k === 'mur' && (A.mur || ['cloche', 'eclair'].includes(A.ty)) || k === 'perce' && (A.perce > 50 || ['cloche', 'eclair', 'laser'].includes(A.ty)) || k === 'rebond' && ['cloche', 'eclair', 'laser', 'retour', 'guide'].includes(A.ty) || k === 'ricochet' && ['cloche', 'laser', 'retour', 'vague'].includes(A.ty) || k === 'soin' && e.co >= e.comax - 1);
export function proposer(dons, A, e, al = Math.random, rare = 0) { const P = Object.keys(DONS).filter(k => (dons[k] || 0) < DONS[k].m && utile(k, A, e)), R = []; while (R.length < 3 && P.length) { const p = P.map(k => (DONS[k].x ? rare ? 2.2 : .5 : rare ? .5 : 1) * (k === 'soin' ? e.co <= 2 ? 2 : .5 : 1) * (dons[k] ? 1.2 : 1)), t = p.reduce((a, b) => a + b, 0); let z = al() * t, i = 0; while (i < P.length - 1 && (z -= p[i]) > 0) i++; R.push(P.splice(i, 1)[0]); } return R; }
// ---- Les monstres. ia : sa façon de se battre. deg : demi-cœurs enlevés. vole : passe au-dessus de tout. ----
export const MOBS = {
  limasse: { n: 'Limasse', g: 'tiny_slug_', pv: 24, v: 20, r: 6, ia: 'colle', or: 1 },
  gobelin: { n: 'Gobelin', g: 'gobelin', pv: 26, v: 52, r: 5, ia: 'elance', or: 1 },
  graine: { n: 'Cracheuse de graines', g: 'pumpkin_dude', pv: 48, v: 0, r: 7, ia: 'tourelle', tir: 'graine', or: 2 },
  mousse: { n: 'Mousse', g: 'swampy_', pv: 40, v: 74, r: 7, ia: 'saute', petits: 'limasse', or: 2 },
  belier: { n: 'Fonceur', g: 'orc_warrior', pv: 52, v: 26, r: 7, ia: 'charge', or: 2 },
  marmot: { n: 'Marmot', g: 'tiny_zombie', pv: 17, v: 44, r: 5, ia: 'colle', or: 1, lot: 3 },
  zombie: { n: 'Traînard', g: 'zombie_', pv: 76, v: 18, r: 6, ia: 'colle', deg: 2, or: 2 },
  os: { n: 'Lanceur d\'os', g: 'skelet', pv: 36, v: 34, r: 6, ia: 'loin', tir: 'os', or: 2 },
  boueux: { n: 'Boueux', g: 'muddy_', pv: 50, v: 46, r: 7, ia: 'plonge', tir: 'boue', or: 2 },
  hache: { n: 'Masque', g: 'masked_orc', pv: 50, v: 28, r: 7, ia: 'loin', tir: 'hache', or: 2 },
  gele: { n: 'Grelottant', g: 'ice_zombie_', pv: 46, v: 22, r: 6, ia: 'loin', tir: 'givre', or: 2 },
  esprit: { n: 'Courant d\'air', g: 'esprit', pv: 34, v: 58, r: 6, ia: 'vole', vole: 1, or: 2 },
  apothicaire: { n: 'Apothicaire', g: 'doc', pv: 46, v: 30, r: 7, ia: 'fiole', or: 3 },
  limace: { n: 'Grosse limace', g: 'limace_', pv: 78, v: 16, r: 8, ia: 'colle', deg: 2, petits: 'limasse', or: 2 },
  diablotin: { n: 'Diablotin', g: 'imp', pv: 28, v: 50, r: 5, ia: 'vole', vole: 1, tir: 'feu', or: 2 },
  cracheur: { n: 'Cracheur de feu', g: 'chort', pv: 54, v: 30, r: 6, ia: 'flamme', or: 3 },
  bombeur: { n: 'Mèche courte', g: 'wogol', pv: 40, v: 56, r: 6, ia: 'bombe', deg: 2, or: 2 },
  chaman: { n: 'Chaman', g: 'orc_shaman', pv: 54, v: 26, r: 7, ia: 'chaman', tir: 'feu', or: 4 },
  ombre: { n: 'Ombre', g: 'ombre', pv: 32, v: 44, r: 6, ia: 'elance', or: 1 },
  sorciere: { n: 'Invocatrice', g: 'necromancer_', pv: 58, v: 24, r: 7, ia: 'invoque', tir: 'ame', or: 4 },
  gardien: { n: 'Gardien', g: 'gardien', pv: 80, v: 28, r: 7, ia: 'charge', deg: 2, or: 3 },
  coffre: { n: 'Coffre affamé', g: 'chest_mimic_open_', pv: 90, v: 60, r: 7, ia: 'saute', deg: 2, or: 14 },
  potiron: { n: 'Le Roi Potiron', g: 'pumpkin_dude', ech: 2.5, pv: 900, v: 24, r: 17, ia: 'chef', deg: 2, chef: 1, or: 40, A: ['eventail', 'saut', 'petits', 'spirale'], P: 'limasse', tir: 'graine' },
  colosse: { n: 'Le Colosse', g: 'colosse', ech: 1.5, pv: 1000, v: 26, r: 19, ia: 'chef', deg: 2, chef: 1, or: 60, A: ['ruee', 'saut', 'petits', 'anneau'], P: 'marmot', tir: 'boue' },
  ogre: { n: 'L\'Ogre des glaces', g: 'ogreg', ech: 1.5, pv: 1200, v: 24, r: 19, ia: 'chef', deg: 2, chef: 1, or: 80, A: ['pics', 'boules', 'anneau', 'ruee'], P: 'limasse', tir: 'givre' },
  braise: { n: 'Gueule de braise', g: 'big_demon', ech: 1.5, pv: 1350, v: 28, r: 19, ia: 'chef', deg: 2, chef: 1, or: 110, A: ['lance', 'pluie', 'ruee', 'eventail', 'petits'], P: 'diablotin', tir: 'feu' },
  dame: { n: 'La Dame du grenier', g: 'dame_', ech: 2.5, pv: 1550, v: 30, r: 15, ia: 'chef', deg: 2, chef: 1, or: 160, A: ['fuite', 'spirale', 'pluie', 'petits', 'croix'], P: 'ombre', tir: 'ame' }
};
// Les tirs des monstres : v vitesse, r rayon, deg en demi-cœurs.
export const TIRS = { graine: { v: 82, r: 3.5, c: ['#ffd27a', '#ff8a2e'] }, os: { v: 104, r: 4, g: 'os', c: ['#ffffff', '#cfc3b4'] }, boue: { v: 78, r: 4, c: ['#b08a7a', '#6b4a44'] }, hache: { v: 120, r: 6, g: 'a_axe', retour: 1, tour: 1 }, givre: { v: 84, r: 4, gel: 1, c: ['#eafcff', '#5fc8ff'] }, feu: { v: 96, r: 4, c: ['#ffe27a', '#ff5a1e'] }, ame: { v: 74, r: 4, c: ['#f0dcff', '#a04bff'] }, boule: { v: 88, r: 7, gel: 1, rebond: 3, c: ['#ffffff', '#8fdcff'] } };
// ---- Les salles. # mur, ~ trou ou liquide (les tirs passent), c caisse, ^ pics. On arrive en bas, la porte est en haut au milieu. ----
const P0 = `
...........|...........|..##...##..|...........|...........|....~~~....|....~~~....|...........|.##.....##.|...........|...........|...c...c...|...........|..##...##..|...........|...........|...........
...........|...........|.#.......#.|.#.......#.|...........|....###....|...........|...........|~~.......~~|~~.......~~|...........|...........|....###....|...........|.#.......#.|.#..c.c..#.|...........
...........|...........|...#...#...|...........|.~~.....~~.|.~~.....~~.|...........|.....#.....|....###....|.....#.....|...........|.~~.....~~.|.~~.....~~.|...........|...#...#...|...........|...........
...........|...........|.###...###.|...........|...........|...c...c...|...........|###.....###|...........|...........|....~~~....|....~~~....|...........|.###...###.|...........|...........|...........
...........|...........|...........|..#.....#..|..#.....#..|..#..c..#..|...........|...........|....^^^....|....^^^....|...........|...........|..#..c..#..|..#.....#..|..#.....#..|...........|...........
...........|...........|.~.......~.|.~~.....~~.|.~~~...~~~.|...........|...........|...##.##...|...........|...........|.~~~...~~~.|.~~.....~~.|.~.......~.|...........|...........|...........|...........
...........|...........|...........|##.......##|.....#.....|.....#.....|...c.#.c...|...........|..~~...~~..|..~~...~~..|...........|.....#.....|.....#.....|.....#.....|##.......##|...........|...........
...........|...........|..c.....c..|....#.#....|...........|.##.....##.|...........|...~~.~~...|...~~.~~...|...........|.##.....##.|...........|....#.#....|..c.....c..|...........|...........|...........
...........|...........|...........|.#.#...#.#.|...........|...........|.#.#...#.#.|...........|....^.^....|...........|.#.#...#.#.|...........|...........|.#.#...#.#.|...........|...........|...........
...........|...........|.~~~~......|.~.........|...........|......#....|......#....|...c.......|...........|....#......|....#......|...........|.........~.|......~~~~.|...........|...........|...........
...........|...........|.....#.....|....###....|.....#.....|...........|.~~.....~~.|.~.......~.|...........|...........|.~.......~.|.~~.....~~.|...........|.....#.....|....###....|...........|...........
...........|...........|...........|.####......|...........|...c..^....|......####.|...........|...........|.####......|....^..c...|...........|......####.|...........|...........|...........|...........`;
const PC = `
...........|...........|...........|...........|.#.......#.|...........|...........|...........|...........|...........|...........|...........|.#.......#.|...........|...........|...........|...........
...........|...........|...........|.~.......~.|.~.......~.|...........|...........|...........|...#...#...|...........|...........|...........|.~.......~.|.~.......~.|...........|...........|...........
...........|...........|...........|...........|...........|..#.....#..|...........|...........|...........|...........|...........|..#.....#..|...........|...........|...........|...........|...........`;
const lirP = s => s.trim().split('\n').map(x => x.split('|'));
export const PLANS = lirP(P0), PLANSC = lirP(PC), PAUSE = Array.from({ length: LI }, (_, y) => y === 4 || y === 12 ? '.#.......#.' : '...........');
// La salle numéro n (1 à salles) d'un monde, toujours la même pour une graine : ses murs, puis ses vagues.
export function salle(w, n, g, infini = 0) {
  const M = MONDES[w], al = hasard(g * 131 + w * 977 + n * 7919), chef = infini ? n % 5 === 0 : n === M.salles, L = chef ? PLANSC : PLANS, plan = L[Math.floor(al() * L.length)].map(x => al() < 0 ? x : x), mir = al() < .5; const R = { w, n, chef, plan: mir ? plan.map(x => [...x].reverse().join('')) : plan, vagues: [] };
  const libres = []; for (let y = 1; y < LI - 6; y++) for (let x = 0; x < CO; x++) if (R.plan[y][x] === '.') libres.push([x, y]); const place = () => libres.splice(Math.floor(al() * libres.length), 1)[0] || [5, 2];
  if (chef) { R.vagues = [[[M.boss, 5, 4]]]; return R; }
  const dif = infini ? 2.2 + n * .28 : 2.5 + w * .26 + n * .56 + (w ? 0 : n * .12), nv = infini ? 2 + (n > 8) : n < 2 ? 1 : n < 5 ? 2 : 3, dispo = M.L.slice(0, infini ? 99 : Math.min(M.L.length, 2 + n)), cout = k => (MOBS[k].pv / 30) * (MOBS[k].ia === 'colle' ? .8 : MOBS[k].ia === 'elance' ? 1.1 : 1.15);
  for (let v = 0; v < nv; v++) { let b = dif * (1 + v * .18) * 1.15; const V = [], t1 = dispo[Math.floor(al() * dispo.length)], t2 = dispo[Math.floor(al() * dispo.length)]; while (b > .4 && V.length < 9) { const k = al() < .55 ? t1 : al() < .6 ? t2 : dispo[Math.floor(al() * dispo.length)], m = MOBS[k]; if (m.ia === 'chaman' && V.some(x => x[0] === k) || m.ia === 'invoque' && V.filter(x => x[0] === k).length > 1) { b -= .3; continue; } for (let q = 0; q < (m.lot || 1); q++) V.push([k, ...place()]); b -= cout(k) * (m.lot || 1); } R.vagues.push(V); }
  return R; }
export const pvDe = (k, w, n, joueurs = 1, infini = 0) => { const m = MOBS[k]; return Math.round(m.pv * (infini ? 1.3 * Math.pow(1.13, n) : MONDES[w].f * (1 + (n - 1) * (m.chef ? 0 : .09))) * (1 + .7 * (joueurs - 1)) * (m.chef && infini ? .8 : 1)); };
// Le score : ce qu'on a traversé, puis la vitesse et les monstres.
export const points = s => Math.round(s.w * 1000 + s.n * 100 + s.k * 3 + (s.gagne ? 500 + Math.max(0, 600 - s.t) : 0)), armesDe = P => ARMES.filter(a => !a.ouvre || (P[a.ouvre[0]] || 0) >= a.ouvre[1]), finis = P => MONDES.filter((m, i) => (P[i] || 0) >= m.salles).length;
// Un chemin existe-t-il ? Sert aux essais et à la marche des monstres : distance de chaque case jusqu'à un point.
export function champ(plan, cx, cy, casse) { const D = new Int16Array(CO * LI).fill(-1), F = [cy * CO + cx]; D[F[0]] = 0; for (let i = 0; i < F.length; i++) { const c = F[i], x = c % CO, y = (c - x) / CO; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, q = Y * CO + X; if (X < 0 || Y < 0 || X >= CO || Y >= LI || D[q] >= 0) continue; const t = plan[Y][X]; if (t === '#' || t === '~' || t === 'c' && !casse?.has(q)) continue; D[q] = D[c] + 1; F.push(q); } } return D; }
