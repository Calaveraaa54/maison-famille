// On dirait une patate : les mots à dessiner, et l'oreille du jeu. Une ligne : mot affiché|autres façons de le dire. Vrais synonymes seulement.
const M = `
Un avion|avions|aeroplane|avion de ligne|jet
Une fourmi
Une pomme
Une banane
Un bus|autobus|autocar|car
Une maison|cabane|pavillon
Une abeille|guepe|bourdon
Un vélo|bicyclette|bicloune|vtt
Un papillon
Un cactus
Un chameau|dromadaire
Une bougie|chandelle|cierge
Une voiture|auto|automobile|bagnole|caisse|vehicule
Un chat|matou|minou|chaton
Un chien|toutou|chiot|clebard
Une église|eglise|chapelle|cathedrale
Une horloge|pendule|montre|heure
Une vache|bovin
Un crabe
Une couronne|couronne de roi
Un dauphin
Un donut|beignet|doughnut
Un canard|caneton
Un éléphant
Une enveloppe|lettre|courrier
Des lunettes|lunette|lunettes de vue|lunettes de soleil
Un poisson
Une fleur|marguerite|paquerette
Une grenouille|crapaud|rainette
Une girafe
Une guitare
Un hamburger|burger|cheeseburger
Un chapeau|haut de forme
Un hélicoptère|helico
Un cheval|jument|poney
Une glace|cornet|cornet de glace|creme glacee|sorbet
Une clé|clef
Une échelle|escabeau
Une ampoule|lampe
Un lion
Une sirène
Un champignon|cepe|amanite
Une pieuvre|poulpe
Un hibou|chouette
Un palmier|cocotier
Un pingouin|manchot
Un cochon|porc|goret
Un ananas
Une pizza|part de pizza
Un lapin|lievre
Un arc-en-ciel
Un bateau|voilier|bateau a voile|navire
Des ciseaux|ciseau
Un mouton|brebis|agneau
Une tête de mort|crane|squelette
Un escargot|limace
Un serpent|couleuvre|vipere
Un bonhomme de neige|bonhomme
Une araignée
Une étoile
Une fraise
Un soleil
Une épée|sabre|glaive
Une théière|bouilloire
Un téléphone|portable|smartphone|combine
Une tente|camping
Une brosse à dents
Un tracteur
Un train|locomotive|tgv|metro
Un parapluie|ombrelle
Une baleine|cachalot
Un verre de vin|verre|vin|verre a pied
Un sapin de Noël|sapin|noel|arbre de noel
Un fantôme|revenant|spectre
Une fusée|navette spatiale
Une guirlande|lampions
Un crocodile|alligator
Une tortue
Un requin
Un singe|chimpanze|gorille
Un kangourou
Un ours|nounours|ourson
Une chauve-souris
Un hérisson
Un écureuil
Un paon
Un coq|poule|coquelet
Une moustache|moustaches
Une barbe|barbu
Une dent|molaire
Un nez
Une oreille
Une main|cinq doigts
Un pied|orteils|doigts de pied
Un œil|yeux|oeil
Une langue|tirer la langue
Un pansement|sparadrap
Une chaussette|chaussettes
Un slip|culotte|calecon|sous vetement
Un soutien-gorge|soutif
Une cravate
Un nœud papillon|noeud pap
Des bottes|botte
Des talons hauts|talon|talons|escarpins|chaussure a talon
Un maillot de bain|bikini
Une valise|bagage|bagages
Un sac à dos|cartable
Une poubelle|dechets|ordures
Un balai
Un aspirateur
Une machine à laver|lave linge|lessive
Un lave-vaisselle|vaisselle
Un frigo|refrigerateur|frigidaire
Un micro-ondes
Un grille-pain|toaster
Une poêle|crepe|crepiere
Une casserole|marmite
Une fourchette|couvert
Un couteau
Un tire-bouchon
Une bouteille|bouteille de vin
Une baguette|pain|baguette de pain
Un croissant
Un camembert|fromage
Une raclette
Des frites|frite|cornet de frites
Un œuf au plat|oeuf|oeufs|oeuf sur le plat
Un hot-dog|saucisse
Des spaghettis|pates|spaghetti|nouilles
Un gâteau d'anniversaire|gateau|anniversaire|bougies
Un barbecue|bbq|grillade|brochette
Un poulet rôti|poulet|poulet roti
Une crêpe|crepes|galette
Un avocat
Une carotte
Une aubergine
Un poireau
Une pastèque|melon d'eau
Des cerises|cerise
Un raisin|grappe|raisins
Une cheminée|feu de cheminee|cheminee qui fume
Une tour Eiffel|tour eiffel|paris
Un château|chateau fort|chateau
Un moulin|moulin a vent|eolienne|ventilateur
Un igloo
Une île déserte|ile
Un volcan|eruption
Une montagne|montagnes|ski
Un pont
Un phare
Un feu rouge|feu|feu tricolore
Une piscine|plongeoir
Une balançoire
Un toboggan
Un ascenseur
Un escalier|escaliers|marches
Une porte|serrure
Une fenêtre|volet|volets
Une baignoire|bain|prendre un bain
Une douche|se doucher|prendre une douche
Des toilettes|toilette|wc|cuvette|chiottes
Du papier toilette|pq|papier wc|rouleau
Une brouette
Une tondeuse|tondre
Un arrosoir|arroser
Une tronçonneuse
Un marteau|clou
Un tournevis
Une prise électrique|prise
Un ordinateur|pc|ordi|ecran
Une télévision|tele|televiseur|ecran
Une télécommande|zapette
Un appareil photo|photo
Un casque|ecouteurs|casque audio
Un micro|microphone|karaoke
Un piano|clavier
Une batterie|tambour
Un ballon de foot|ballon|foot|football
Une raquette|tennis|raquette de tennis
Un panier de basket|basket|panier
Une boule de pétanque|petanque|boules|cochonnet
Un parachute|sauter en parachute
Une montgolfière|ballon
Un sous-marin
Un camion|poids lourd|semi remorque
Une ambulance
Une moto|scooter|mobylette
Une trottinette
Un cerf-volant
Un cadeau|paquet cadeau|paquet
Un tapis volant
Une bague|diamant|alliance|bague de fiancailles
Un trésor|coffre|coffre au tresor
Une carte au trésor|carte
Une boussole
Un sablier
Une loupe
Un aimant
Une bombe
Une citrouille|halloween|potiron
Un cercueil|tombe|cimetiere
Une toile d'araignée|toile
Une licorne
Un dragon
Un dinosaure|dino|tyrannosaure|t rex|diplodocus
Un extraterrestre|alien|ovni|martien
Un robot
Dormir|dort|il dort|sommeil|sieste|faire la sieste|dodo|faire dodo|ronfler
Pleuvoir|pluie|il pleut|averse
Nager|natation|nage|crawl
Pêcher|peche|pecheur|aller a la peche|canne a peche
Pleurer|pleure|larmes|larme|triste
Rire|rigoler|mdr|rit
Chanter|chante|chanteur|chanteuse
Danser|danse|danseur|danseuse
Courir|course|cours|coureur|jogging|footing
Tomber|chute|tombe|glisser
S'embrasser|embrasser|bisou|baiser|bisous|s embrasser
Ronfler|ronflement|dormir
Se raser|raser|rasoir|rasage
Se brosser les dents|brosser les dents|brosse a dents|laver les dents
Faire la vaisselle|vaisselle|laver la vaisselle|debarrasser
Faire du ski|ski|skier|skieur
Faire du surf|surf|surfer|surfeur
Soulever des haltères|haltere|halteres|musculation|muscu|altere
Dire au revoir|au revoir|coucou|bonjour|saluer|faire coucou
Un accident de voiture|accident
Une bataille de boules de neige|boule de neige|boules de neige
Un embouteillage|bouchon|bouchons|embouteillages
Un déménagement|demenager|cartons|carton
Un coup de soleil|bronzer|coups de soleil
Le Père Noël|pere noel|papa noel|santa
Un pirate|corsaire
Un clown
Un cuisinier|cuisiniere|chef|cuistot
Un pompier|pompiere|pompiers
Un roi|reine
Un bébé|bebe|nourrisson|poupon
Une mariée|mariage|marie|robe de mariee
Un coiffeur|coiffeuse|coiffure|se coiffer
Un astronaute|cosmonaute|spationaute
Un magicien|magicienne|magie|tour de magie
Un vampire|dracula
Une sorcière|sorciere|balai de sorciere
Un super-héros|super heros|superman
Un ninja
Un cow-boy|cowboy
Un facteur|factrice
Un épouvantail
Une mamie|grand mere|mamy|vieille dame
Un arbitre|carton rouge|carton jaune
Un squelette|os
`;
const net = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, ' ').trim(), VIDES = new Set('le la les l un une des du de d a au aux en et qui que se s c est cest on il elle y dans sur ce cet cette mon ma ton ta son sa je crois peut etre'.split(' '));
const mots = s => net(s).split(' ').filter(x => x && !VIDES.has(x)), racine = w => w.length > 3 ? w.replace(/(?:s|x)$/, '') : w;
// Comme ça se prononce : « elefan », « fourchete » et « bicyclète » passent.
const son = w => racine(w).replace(/ph/g, 'f').replace(/eau|au/g, 'o').replace(/ai|ei|et$|er$|ez$/g, 'e').replace(/qu|ck|k|c(?![eiyh])/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/y/g, 'i').replace(/gu(?=[ei])/g, 'g').replace(/en|em|am/g, 'an').replace(/h/g, '').replace(/z/g, 's').replace(/(.)\1+/g, '$1').replace(/(?:e|t|d|p)$/, '');
function ecart(a, b) { if (Math.abs(a.length - b.length) > 3) return 9; const D = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) D[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) D[i][j] = Math.min(D[i][j], D[i - 2][j - 2] + 1); } return D[a.length][b.length]; }
const marge = n => n < 4 ? 0 : n < 7 ? 1 : n < 11 ? 2 : 3;
export const lireMot = l => { const [a, ...s] = String(l).split('|').map(x => x.trim()).filter(Boolean); return { a, L: [a, ...s].map(x => mots(x).map(racine)).filter(x => x.length) }; };
export const MOTS = M.trim().split('\n').filter((x, i, T) => T.indexOf(x) === i);
let CONNUS = null; const connus = () => CONNUS ||= new Set(MOTS.flatMap(l => lireMot(l).L.map(x => x.join(' '))));
// Le verdict sur une proposition : 2 trouvé, 1 tu brûles, 0 non. Un autre vrai mot de la liste n'est jamais pris pour une faute de frappe.
export function juger(x, ligne) {
  const P = mots(x).map(racine), { L } = lireMot(ligne); if (!P.length) return 0; const p = P.join(' ');
  if (L.some(c => c.join(' ') === p)) return 2; if (connus().has(p)) return 0;
  for (const c of L) for (let i = 0; i + c.length <= P.length; i++) if (c.every((w, k) => P[i + k] === w)) return 2;
  const colle = P.join(''); if (L.some(c => c.join('') === colle)) return 2; let pres = 0;
  for (const c of L) { const w = c.join(''), e = ecart(colle, w); if (e <= marge(w.length) && colle[0] === w[0] || e === 1 && w.length > 4) return 2; if (w.length > 3 && son(colle) === son(w) && son(w).length > 2) return 2; if (c.length > 1 && c.every(q => P.some(r => r === q || q.length > 3 && ecart(r, q) <= 1))) return 2; if (e <= marge(w.length) + 1 && w.length > 4 || c.length > 1 && c.some(q => q.length > 3 && P.includes(q))) pres = 1; }
  if (P.length > 1) for (const w of P) if (w.length > 3 && !connus().has(w) && L.some(c => c.length === 1 && ecart(w, c[0]) <= marge(c[0].length) && w[0] === c[0][0])) return 2;
  return pres;
}
const DITS = {
  accueil: ['20 secondes, un doigt, et aucune dignité.', 'Personne ne sait dessiner. C\'est tout l\'intérêt.', 'Le plus beau dessin finit sur le frigo. Les autres aussi.', 'Tu avais 4 en arts plastiques ? Bienvenue.'],
  seul: ['Il faut être deux. Sinon c\'est juste du dessin.', 'Il manque quelqu\'un pour se moquer.'],
  pret: ['Échauffe ton doigt.', 'Pas de lettres, pas de chiffres. On te voit.', 'Taille ton index.'],
  choisit: ['{p} choisit. Ça sent la patate.', '{p} réfléchit. C\'est rarement bon signe.', '{p} hésite entre deux catastrophes.', '{p} cherche le plus facile. Ne juge pas.'],
  trouve: ['Trouvé ! Un œil de lynx.', 'Oui ! Et pourtant, vu le dessin…', 'Exact. Tu lis dans les patates.', 'Bravo. Le dessin remercie, lui aussi.', 'Dans le mille.'],
  rate: ['Temps écoulé. Le dessin non plus n\'a pas compris.', 'Raté. C\'était pourtant… non, c\'était pas clair.', 'Trop tard. Le frigo s\'est refermé.', 'Personne ne t\'en voudra. Regarde le dessin.'],
  aucun: ['Personne n\'a trouvé. {p} plaide l\'art abstrait.', '{p} dit que c\'était évident. Personne d\'autre.', 'Zéro. Le musée de {p} ferme ses portes.', 'Même la patate s\'est vexée.'],
  tous: ['Tout le monde a trouvé. {p} se prend pour Picasso.', '{p} dessine presque aussi bien que ça ressemble.', 'Un sans-faute. {p} encadre son doigt.'],
  moitie: ['Certains ont vu. D\'autres ont vu autre chose.', 'Un dessin, plusieurs écoles de pensée.', '{p} a son public. Petit, mais fidèle.'],
  siffle: ['Coup de sifflet ! {p} a écrit. Le stylo est confisqué.', 'Carton rouge pour {p}. On dessine, on n\'écrit pas.'],
  gagne: ['{p} a droit au grand aimant, au milieu du frigo.', '{p} signe des autographes près du beurre.', '{p} gagne. Son dessin aussi, par charité.'],
  dernier: ['{p} finit derrière le frigo, avec les miettes.', 'Pour {p}, ce sera l\'aimant de la pizzeria.']
};
const lu = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export function dire(k, p = '') { const L = DITS[k]; let V = lu('tv-' + k, []).filter(n => n < L.length); if (V.length >= L.length) V = V.slice(-1); const R = L.map((_, n) => n).filter(n => !V.includes(n)), n = R[Math.floor(Math.random() * R.length)]; try { localStorage.setItem('tv-' + k, JSON.stringify([...V, n])); } catch { } return L[n].replaceAll('{p}', p); }
