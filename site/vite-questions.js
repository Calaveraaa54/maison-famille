// Les questions du « Dernier débarrasse ». Une par ligne : question|bonne réponse|fausse|fausse. La bonne est toujours écrite en premier ici, puis mélangée.
import { graine, melanger } from './vite-moteur.js?v=35';
const Q = `
De quelle couleur est le cheval blanc d'Henri IV, un jour où il est propre ?|Blanc|Henri|Quatre
Combien de pattes a un chien qui en a quatre ?|Quatre|Le chien|Demande au chien
Tu doubles le deuxième. Tu es combien ?|Deuxième|Premier|Fatigué
Qu'est-ce qui est jaune et qui est une banane ?|Une banane|Un citron déguisé|Le soleil
Combien de mois ont 28 jours ?|Tous|Un seul|Février
Le plus lourd : un kilo de plumes ou un kilo de plomb ?|Pareil|Le plomb|Les plumes
Le contraire de « pas oui », c'est…|Oui|Non|Pas pas non
Lequel n'est pas un légume ?|Le camion|La carotte|Le poireau
Que met-on dans un grille-pain ?|Du pain|La main|Toute sa confiance
Le papa de ton papa, c'est qui, pour ton papa ?|Son papa|Son papy|Un papa de trop
Avant que tu l'ouvres, la porte était…|Fermée|Ouverte|Vexée
Que boit la vache ?|De l'eau|Du lait|Un petit café
Un escargot et demi, ça fait combien d'escargots ?|Un et demi|Deux|Du beurre persillé
Quel jour vient après la veille de demain ?|Demain|Hier|Mardi, forcément
Quel jour est la veille de demain ?|Aujourd'hui|Hier|Dimanche
Combien de lettres dans « trois » ?|5|3|4
Combien de lettres dans « le mot » ?|5|3|6
Dans « Où est le chat ? », où est le chat ?|À la fin|Sur le canapé|Il boude
Par quelle lettre finit « alphabet » ?|T|Z|A
Un coq pond un œuf sur un toit pointu. Il roule où ?|Un coq ne pond pas|À gauche|À droite
Tout le monde est parti. Qui reste ?|Personne|Tout le monde|La vaisselle
Qu'a mangé celui qui a mangé le dernier yaourt ?|Le dernier yaourt|L'avant-dernier yaourt|Ses mots
On te demande l'heure. Que te demande-t-on ?|L'heure|Ta montre|De l'argent
Quelle réponse est la plus courte ?|Oui|Celle-ci, je crois|Moi, monsieur
Quelle réponse est la plus longue ?|Celle qui n'en finit pas|Moi|La plus longue
Quelle réponse ne contient pas la lettre E ?|Banana split|Cerise|Pomme
Combien font trois fois rien ?|Rien|Trois|Neuf
Un train électrique va au nord. Où va sa fumée ?|Il n'y en a pas|Au sud|Au wagon-bar
Quand il pleut, l'eau va vers…|Le bas|Le haut|Mes chaussettes
Que trouve-t-on au milieu de « Paris » ?|Un R|Un bouchon|Un pigeon
Quel animal fait « meuh » quand c'est une vache ?|La vache|Un mouton enrhumé|Le voisin
Qui dort dans la chambre d'amis quand il n'y a pas d'amis ?|Personne|Les amis|La planche à repasser
Le plus lourd : un éléphant ou sa photo ?|L'éléphant|Sa photo|Le photographe
Trois mouches sur la table. Tu en écrases une. Combien restent sur la table ?|Une, aplatie|Deux|Trois
Il y a cinq tartes. Tu en prends deux. Tu en as combien ?|Deux|Trois|Mal au ventre
Vers où roule une roue carrée ?|Elle ne roule pas|À gauche|Vers le garage
Que dit quelqu'un qui ne dit rien ?|Rien|Quelque chose|Pardon ?
Le lundi, on est quel jour ?|Lundi|Mardi, presque|Trop tôt
Quel fruit y a-t-il dans une tarte aux pommes ?|Des pommes|Des poires|Des tartes
Deux canards, ça fait combien de becs ?|Deux|Quatre|Un magret
Combien de fois la lettre N dans « un éléphant » ?|Deux|Une|Trois
De quelle couleur est une orange verte ?|Verte|Orange|Rouge de honte
Tu manges ta soupe à la fourchette. Il te manque…|Une cuillère|De la soupe|Un avocat
La sœur de ton cousin, c'est ta…|Cousine|Sœur|Belle-mère
La plus rapide : un lièvre à pied ou une tortue en TGV ?|La tortue|Le lièvre|Le contrôleur
Tu as une allumette, une bougie et une lampe à pétrole. Tu allumes d'abord…|L'allumette|La bougie|La lampe
De quelle couleur est la boîte noire d'un avion ?|Orange|Noire|Boîte
Combien de temps a duré la guerre de Cent Ans ?|116 ans|100 ans|Un long week-end
Que fête-t-on le 1er janvier ?|Le Nouvel An|Noël|La sieste
Où fait-on la queue à la boulangerie ?|À la boulangerie|À la piscine|Chez le notaire
Quel mot est écrit ici : « poisson » ?|Poisson|Boisson|Poison
Lequel est bien écrit ?|Quincaillerie|Quincallerie|Quinquaillerie
Lequel de ces mots existe ?|Chaussette|Chaucette|Chossette
Quel nombre vient juste après 3 099 ?|3 100|4 000|3 000
Quelle heure est-il quand il est midi ?|Midi|Minuit|L'heure de râler
Un bébé pingouin, c'est…|Un petit pingouin|Un serveur miniature|Un poulet chic
Pourquoi les plongeurs plongent-ils en arrière ?|Devant, c'est le bateau|Pour le style|Ils boudent
Avant de descendre du train, il faut…|Monter dedans|Courir|Applaudir
Qu'est-ce qui monte et descend sans bouger ?|L'escalier|Le yoyo|Mon moral
Qu'est-ce qui a des dents et ne mord jamais ?|Un peigne|Un requin|Le chien, promis
Combien de « oui » dans « oui oui non oui » ?|Trois|Deux|Non
Chat, chien, lapin. Qui n'est pas dans la liste ?|La girafe|Le chien|Le lapin
Il reste 3 % de batterie. Il reste combien ?|3 %|97 %|Une prise, vite
Le plus important dans un jambon-beurre sans jambon ?|Le beurre|Le jambon|Le regret
Qui a des moustaches et miaule ?|Le chat|Tonton|Le concombre
Tu es au rez-de-chaussée et tu descends. Tu arrives…|À la cave|Au deuxième|Sur le toit
Quel bruit fait un silence ?|Aucun|Chut !|Boum
Dans « 1, 2, 3, soleil », qu'est-ce qui vient en quatrième ?|Soleil|4|Lune
Une autoroute ou un autoroute ?|Une|Un|Un péage
Où pousse le cacao ?|Sur un cacaoyer|Au supermarché|Dans le placard du haut
Il a mangé une carotte. Qu'a-t-il mangé ?|Une carotte|Un steak de carotte|Le lapin
Combien d'œufs dans une douzaine ?|Douze|Dix|Une omelette
Trouve l'intrus.|Parapluie|Fourchette|Couteau
Trouve l'intrus.|Marteau|Camembert|Roquefort
Trouve l'intrus.|Belle-mère|Requin|Barracuda
Un chauve trouve un peigne. Il a quoi en main ?|Un peigne|Un problème|Ses cheveux
Quel mot se lit pareil dans les deux sens ?|Kayak|Canoë|Pédalo
Lequel flotte ?|Un canard|Une enclume|Un frigo
Tu perds une chaussette de la paire. Il en reste…|Une|Deux|Un mystère
Laquelle de ces phrases est vraie ?|Le feu, ça chauffe|Le feu, ça rafraîchit|Le feu, ça se boit
Combien de roues a un vélo à deux roues ?|Deux|Un guidon|Trois, avec le conducteur
Quand la poule est dans l'eau, elle est…|Mouillée|En bouillon|Un canard
Avec quoi ouvre-t-on un ouvre-boîte ?|On ne l'ouvre pas|Un ouvre-ouvre-boîte|Les dents
Quel est le jour de repos du dimanche ?|Dimanche|Lundi|Il est fatigué
Un poisson se noie. Où est le problème ?|Un poisson ne se noie pas|Dans l'eau|Il a trop bu
Que porte un pompier avec des bretelles rouges ?|Des bretelles rouges|Le chapeau|Plainte
À quoi servent les bretelles du pompier ?|À tenir son pantalon|À éteindre le feu|À voler
Si tu recules en marche arrière, tu vas…|En arrière|En avant|Dans le mur du garage
Combien de couches a un oignon qui pleure ?|C'est toi qui pleures|Douze|Une seule, propre
Qui était là avant hier ?|Avant-hier|Demain|Le facteur
Où finit une saucisse ?|Au bout|Au début|Au milieu
Quel est le meilleur côté d'une tartine tombée par terre ?|Celui sans confiture|Celui sur le tapis|Le côté chien
Il fait nuit. Où est le soleil ?|De l'autre côté|Il est au lit|En réparation
Le petit-déjeuner se mange…|Le matin|Quand il a grandi|Avec un petit
Que fait un sapin après Noël ?|Il perd ses aiguilles|Du tricot|La vaisselle
On a sonné. Qu'est-ce qui a sonné ?|La sonnette|Le chien|Le gratin
Tu bois la tasse. Que bois-tu ?|De l'eau|La tasse|La soucoupe
Qu'y a-t-il sous un tapis volant ?|Du vide|Le parquet|La poussière de mamie
Un sandwich coupé en deux, ça fait…|Deux moitiés|Deux sandwichs|Une dispute
Où se trouve ton coude quand tu le cherches ?|Au milieu du bras|Au bout du nez|Sur la table, malpoli
Quel est le prénom du prince William ?|William|Prince|Harry
Blip, blop, blip, blop, blip…|Blop|Jambon|Le préfet
Ding, dang…|Dong|Dinde|Cent quatre
Un, deux, trois, nous irons au…|Bois|Bar|Tribunal
Et le fromage ?|Avant le dessert|Sous le lit|Mercredi à la banque
Pouet ?|Pouet pouet|Le ministre|14 h 30
Quelle est la bonne réponse ?|La bonne réponse|Une mauvaise réponse|Une réponse affreuse
Tu lis cette question avec…|Mes yeux|Mes genoux|Du ketchup
`;
// Sans question : on voit trois réponses, et rien d'autre.
const MUET = `
Moi ! Moi ! Moi !|Surtout pas moi|Moi non plus
Appuie ici|Pas ici|Ici non plus
Gagné|Perdu|Raté
La bonne réponse|Une mauvaise réponse|Une très mauvaise réponse
Oui, celle-là|Non|Non, vraiment
Trois points gratuits|Zéro point gratuit|La vaisselle gratuite
Ouvert|Fermé|Fermé aussi
Vas-y|Arrête|Recule
`;
// La consigne change au bout d'une seconde : début|fin|bonne|fausses.
const VOLTE = `
Choisis le chat…|…non, le chien !|Le chien|Le chat|Le lapin
Choisis le fromage…|…trop tard, le dessert !|La tarte|Le camembert|Le comté
Choisis la mer…|…il pleut. La montagne !|La montagne|La mer|La piscine
Choisis la chaise…|…elle est cassée. Le tabouret !|Le tabouret|La chaise|Le canapé
Choisis le rouge…|…ou plutôt le blanc !|Un verre de blanc|Un verre de rouge|Un verre d'eau
Choisis le plus grand…|…euh, le plus petit !|Une fourmi|Un éléphant|Un chat
Choisis la salade…|…qui y croit ? Les frites !|Les frites|La salade|Le brocoli
Ne choisis surtout pas la dinde…|…allez, si, la dinde !|La dinde|Le poulet|Le canard
`;
const couper = T => T.trim().split('\n').map(l => l.split('|'));
export const BANQUE = couper(Q).map(([q, ...r]) => ({ q, r, f: '' })), MUETTES = couper(MUET).map(r => ({ q: '', r, f: 'm' })), VOLTES = couper(VOLTE).map(([q, z, ...r]) => ({ q, z, r, f: 'z' }));
const COUL = [['bleu', 'b'], ['rouge', 'r'], ['noir', 'n']], MOT = ['une', 'deux', 'trois'];
// Celles qui se fabriquent : étiquettes échangées, couleurs menteuses, pure vitesse. b : la place de la bonne réponse.
export const FABRIQUES = {
  vite: a => { const b = Math.floor(a() * 3); return { q: ['Appuie vite sur la réponse {n}.', 'La {n}. Vite.', 'Réponse {n}. Ne réfléchis pas.'][Math.floor(a() * 3)].replace('{n}', b + 1), r: ['Réponse 1', 'Réponse 2', 'Réponse 3'], b, f: 'k' }; },
  etiquette: a => { const L = a() < .5 ? [2, 3, 1] : [3, 1, 2], b = Math.floor(a() * 3); return { q: `Appuie là où il est écrit « Réponse ${L[b]} ».`, r: L.map(x => 'Réponse ' + x), b, f: 'k' }; },
  numero: a => { const L = a() < .5 ? [2, 3, 1] : [3, 1, 2], b = Math.floor(a() * 3); return { q: `Appuie sur le bouton numéro ${b + 1}. Ne lis surtout pas ce qu'il raconte.`, r: L.map(x => 'Réponse ' + x), b, f: 'k' }; },
  sauf: a => { const b = Math.floor(a() * 3), [x, y] = [1, 2, 3].filter(n => n !== b + 1); return { q: `Ni la ${x}, ni la ${y}.`, r: ['La une', 'La deux', 'La trois'], b, f: 'k' }; },
  encre: a => { const D = a() < .5 ? [1, 2, 0] : [2, 0, 1], b = Math.floor(a() * 3); return { q: `Appuie sur le mot écrit en ${COUL[b][0]}.`, r: D.map(x => COUL[x][0].toUpperCase()), c: COUL.map(x => x[1]).join(''), b, f: 'c' }; },
  mot: a => { const D = a() < .5 ? [1, 2, 0] : [2, 0, 1], b = Math.floor(a() * 3); return { q: `Appuie sur le mot « ${COUL[D[b]][0]} ». L'encre ment.`, r: D.map(x => COUL[x][0].toUpperCase()), c: COUL.map(x => x[1]).join(''), b, f: 'c' }; },
  change: a => { const x = Math.floor(a() * 3), b = (x + 1 + Math.floor(a() * 2)) % 3; return { q: `Appuie sur la ${x + 1}…`, z: `…non, sur la ${b + 1} !`, r: ['Réponse 1', 'Réponse 2', 'Réponse 3'], b, f: 'z' }; }
};
// Celles qui parlent de vous. {moi} : la personne qui tient ce téléphone, {lui} : quelqu'un d'autre à table.
export const PERSO = [{ q: 'Comment t\'appelles-tu ?', r: ['{moi}', 'Jean-Michel', 'Je ne sais plus'] }, { q: 'Qui tient ce téléphone ?', r: ['{moi}', 'Un pigeon', 'Personne'] }, { q: 'Contre qui joues-tu ?', r: ['{lui}', 'Napoléon', 'La dame de la météo'] }, { q: 'Quel prénom est écrit à l\'envers : « {iul} » ?', r: ['{lui}', 'Napoléon', 'Micheline'] }, { q: 'Combien de personnes jouent en ce moment ?', r: ['{n}', '{n+}', 'Une foule en délire'] }, { q: 'Si {lui} perd, qui perd ?', r: ['{lui}', 'La France', 'Le chat'] }, { q: 'Qui n\'est pas à table avec toi ?', r: ['Napoléon', '{lui}', '{moi}'] }].map(x => ({ ...x, f: 'p' }));
export const cle = x => (x.q + (x.z || '') + x.r[0]).slice(0, 60);
export const privee = t => { const [q, ...r] = String(t).split('|').map(x => x.trim()); return q && r.length === 3 && r.every(Boolean) && new Set(r).size === 3 ? { q, r, f: '' } : null; };
// Le menu d'une partie : dix questions, jamais deux du même genre à la suite, et les dernières compliquées.
export function menu(g, { vus = [], famille = [] } = {}) {
  const a = graine(g), deja = new Map(vus.map((k, n) => [k, n])), pris = new Set(), choisir = L => { const libres = L.filter(x => !pris.has(cle(x))), neufs = libres.filter(x => !deja.has(cle(x))), Z = neufs.length ? neufs : [...libres].sort((x, y) => deja.get(cle(x)) - deja.get(cle(y))).slice(0, Math.max(1, Math.ceil(libres.length / 3))), x = Z[Math.floor(a() * Z.length)]; pris.add(cle(x)); return x; };
  const poser = x => { if (x.b !== undefined) return x; const O = melanger([0, 1, 2], a); return { ...x, r: O.map(n => x.r[n]), b: O.indexOf(0) }; }, fab = k => FABRIQUES[k](a), un = L => L[Math.floor(a() * L.length)];
  const drole = () => { const x = { ...choisir(BANQUE) }; const z = a(); if (z < .1 && x.q.length < 48) x.f = 'v'; else if (z < .18) x.f = 't'; return poser(x); };
  const spec = melanger([() => fab(un(['etiquette', 'numero'])), () => fab(un(['encre', 'mot'])), () => fab(un(['vite', 'sauf'])), () => a() < .4 ? fab('change') : poser(choisir(VOLTES)), () => a() < .5 ? poser(choisir(MUETTES)) : poser(choisir(PERSO))], a), F = famille.filter(Boolean), G = [drole, spec[0], drole, spec[1], F.length ? () => poser(choisir(F)) : drole, spec[2], drole, spec[3], F.length > 1 ? () => poser(choisir(F)) : drole, spec[4]];
  return G.map(f => f());
}
// Les phrases du jeu : chacune son tour, jamais deux fois la même avant d'avoir tout vu.
const DITS = {
  attente: ['On attend les autres. Ils lisent. Lentement.', 'Pendant ce temps, l\'éponge s\'échauffe.', 'Quelqu\'un cherche encore ses lunettes. Ou la réponse.', 'Tu as fini. Tu peux regarder les autres paniquer.', 'La vaisselle n\'a peur de personne. Elle attend, elle aussi.', 'Reste assis. Se lever maintenant, c\'est débarrasser.', 'Ça réfléchit fort. On sent une odeur de grille-pain.', 'Le gratin refroidit. Les réponses aussi.'],
  premier: ['{p}, plus rapide que la main dans le plat de frites.', '{p} n\'a pas lu. {p} a senti.', '{p} a répondu avant la question. Contrôle antidopage demandé.', 'Personne n\'a vu le doigt de {p}. On a juste entendu le vent.', '{p} répond plus vite qu\'à un message de la famille.', '{p} avait déjà fini. {p} est au dessert.'],
  faux: ['Rapide. Faux, mais rapide.', 'Belle vitesse. Mauvaise direction.', 'Ton doigt a répondu. Ton cerveau arrive.', 'C\'était l\'une des deux autres. Presque.', 'Tu avais une chance sur trois. Tu as choisi une autre voie.', 'Faux, avec beaucoup d\'assurance. Respect.', 'La réponse était devant toi. Juste à côté de ton doigt.', 'Même la salière a eu un doute.'],
  juste: ['Bien vu.', 'Net et sans miettes.', 'Tu peux garder ta serviette.', 'Propre. Comme l\'assiette que tu ne laveras pas.', 'Exact. Tu as l\'air presque surpris.', 'Oui. Ça se fête avec un bout de pain.', 'Juste, et sans tacher la nappe.'],
  tard: ['Trop tard. L\'eau du robinet coule déjà.', 'Temps écoulé. Tu voulais appeler un ami ?', 'Tu lisais les ingrédients ?', 'La question est partie. Elle t\'embrasse.', 'Plus de temps. On t\'a gardé une éponge.'],
  dernier: ['{p} débarrasse. Les verres à pied, à la main.', '{p} débarrasse. Et le plat à gratin a accroché.', 'C\'est pour {p}. Le liquide vaisselle est sous l\'évier.', '{p} se lève. Les autres soulèvent leur assiette, c\'est tout ce qu\'ils feront.', '{p} débarrasse. Quelqu\'un a dit « je vais t\'aider ». Personne n\'a bougé.', '{p}, on a laissé tremper. Par gentillesse.', '{p} débarrasse. Il reste aussi les miettes sous la table.', '{p} voulait dire quelque chose. L\'eau coulait trop fort.'],
  gagne: ['{p} reste à table. On lui apporte le café.', '{p} gagne le droit de ne rien faire. Avec les félicitations.', '{p} pose les pieds sous la table et ne les enlève plus.', '{p} choisit le dessert. Et la part.', '{p} a gagné. La modestie attendra demain.'],
  accueil: ['Le plus rapide reste assis. Le dernier débarrasse.', 'Dix questions idiotes. Une montagne de vaisselle.', 'Réponds vite. L\'évier est plein.', 'Ici, réfléchir est une perte de temps. Ne pas réfléchir aussi.'],
  seul: ['Il faut être deux. Tout seul, c\'est toi qui débarrasses.', 'Appelle quelqu\'un. Dis que c\'est prêt, ça marche toujours.', 'Table pour une personne ? Trouve un adversaire.'],
  pret: ['Doigt en l\'air. Celui qui appuie, pas l\'autre.', 'Tout le monde a les mains propres ?', 'Serviette autour du cou. On va y aller.']
};
const lu = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export function dire(k, p = '') { const L = DITS[k]; let V = lu('dv-' + k, []).filter(n => n < L.length); if (V.length >= L.length) V = V.slice(-1); const R = L.map((_, n) => n).filter(n => !V.includes(n)), n = R[Math.floor(Math.random() * R.length)]; try { localStorage.setItem('dv-' + k, JSON.stringify([...V, n])); } catch { } return L[n].replaceAll('{p}', p); }
