// Les duos du Faux Cousin : deux mots très connus qui partagent trois ou quatre indices évidents, et se séparent sur un autre. Trop proches (abeille et guêpe), la manche est injouable. Un joueur reçoit l'un, tous les autres reçoivent l'autre. « Mot#sens » : même mot, ou même son, mais pas le même sens. Le troisième morceau est la blague du verdict.
// On ajoute toujours à la fin, pour ne pas décaler les parties en cours.
const D = `
La baleine~Le requin~Un seul des deux mérite une musique qui fait peur.
Batman~Zorro~Deux hommes masqués qui sortent la nuit. Leurs mères s'inquiètent.
Batman~Dracula~Une cape, la nuit, et aucune vie sociale.
Superman~Le Père Noël~Les deux volent en rouge. Un seul vous juge toute l'année.
Astérix~Napoléon~Petits, mais il ne faut pas le leur dire.
Obélix~Le sanglier~L'un a mangé l'autre. Affaire classée.
Tintin~Sherlock Holmes
Harry Potter~Dark Vador~Un bâton qui brille et de gros problèmes avec papa.
Harry Potter~Le magicien~Un seul des deux a fait des études.
Voldemort~Le serpent~Même absence de nez.
Mickey~La souris#animal~L'un a son château. L'autre a votre placard.
Mario~Le plombier~Un seul des deux vient quand on l'appelle.
Mario~Le champignon
Sonic~Le hérisson~Le même, mais bien dans ses baskets.
Zorro~Le pirate
James Bond~Le notaire~Même costume. Pas les mêmes week-ends.
Dracula~Le moustique~Les deux vous sucent le sang, un seul est poli.
Dracula~L'ail~Ils ont un passif.
King Kong~Le gorille
King Kong~La tour Eiffel
Godzilla~Le lézard~Une simple question d'échelle.
Le Père Noël~Le facteur~Les deux passent chez tout le monde. Un seul a droit au petit verre.
Le Père Noël~Le pompier~Tout en rouge, et ils passent par la fenêtre.
Tarzan~Le singe~L'un des deux porte un slip.
Messi~Cristiano Ronaldo~Le débat a gâché plus de repas que la politique.
Mbappé~Zidane~Un sprint contre un coup de tête.
Mbappé~Sonic~On n'a pas eu le temps de voir lequel était l'imposteur.
Neymar~Titanic~Les deux sont tombés, et on en parle encore.
Michael Jackson~L'astronaute~Ils ont tous les deux marché sur la Lune.
Elvis Presley~Johnny Hallyday
Céline Dion~Titanic~On n'en entend jamais un sans l'autre.
Édith Piaf~L'accordéon
Louis XIV~Le roi~L'État, c'est l'imposteur.
Louis XIV~Le soleil
Mozart~Beethoven
Van Gogh~Le tournesol
Picasso~Le clown
Charlie Chaplin~Louis de Funès~L'un ne parlait pas. L'autre, on aurait bien aimé.
Jeanne d'Arc~Le barbecue~On va dire que c'est historique.
L'OM~Le PSG~On ne dira pas lequel est l'imposteur. Mais on a tous une idée.
Le coca~Le café~Les deux empêchent de dormir. Surtout l'addition.
Le coca~Le Pepsi~« Vous avez du Coca ? » « Pepsi, ça ira ? » Non. Ça n'ira pas.
McDonald's~L'hôpital~L'un mène parfois à l'autre.
McDonald's~Le restaurant~On va dire que ça compte.
Burger King~Le roi~Un seul des deux fait des menus.
Ikea~Les Lego~Dans les deux cas, il manque une pièce.
Ikea~Un mariage~Beaucoup de couples n'ont pas survécu au premier.
Lamborghini~Le vélo~Une seule des deux fait transpirer. Au moment de payer aussi.
Le dauphin~Le chien~Les deux sourient. Un seul vole le rôti.
Le chat~Le chien~L'un t'aime. L'autre te tolère.
Le chat~Le roi~Ils pensent tous les deux que la maison est à eux.
Le loup~Le chien~Même famille. Comme vous.
Le cheval~La moto
La vache~Le hamburger~On préfère ne pas faire le lien.
Le mouton~Le lit~On compte sur l'un pour finir dans l'autre.
La poule~L'œuf~Lequel était là en premier ? L'imposteur.
Le canard#animal~Le canard#journal
La girafe~La tour Eiffel~Vues d'en bas, c'est exactement pareil.
L'éléphant~L'ordinateur~Une grosse mémoire, et ça prend de la place.
Le zèbre~La prison~C'est surtout la tenue.
L'araignée~Le dentiste~Personne ne crie aussi fort pour autre chose.
Le moustique~Le réveil~Même bruit, même heure, même envie de l'écraser.
L'escargot~La caravane~Lent, avec la maison sur le dos.
La tortue~Le métro
La tortue~Le lapin~Le plus lent a quand même été accusé.
Le hérisson~Le cactus~Ça pique, mais on les aime.
Le cactus~La brosse à dents~On espère que personne ne s'est trompé ce matin.
L'ours~Le canapé~L'hiver, on ne voit plus la différence.
Le panda~Le doudou
Le perroquet~Le professeur~L'un répète. L'autre aussi.
Le pingouin~Le notaire~Même costume. Même démarche.
Le hibou~Le réveil~Aucun des deux ne vous laisse dormir.
La chauve-souris~Le parapluie~Même mécanisme.
Le crocodile~Le sac à dos
Le cochon~Le saucisson~L'avant et l'après. Paix à son âme.
La raclette~Le barbecue~Une question de saison. Et de cholestérol.
Le couscous~La paella~Aucune des deux grands-mères ne pardonnera la comparaison.
Les crêpes~La pizza~Rond, plat, et il en reste toujours une ratée.
Le croissant~La Lune~Un seul se trempe dans le café.
Le kebab~L'hôpital~Deux heures du matin, dans les deux cas.
Les pâtes~Le riz~Il reste toujours trop de l'un, et jamais assez de l'autre.
Le miel~La moutarde~On ne se trompe qu'une fois.
La fraise~Le dentiste~Surtout quand elle tourne.
La pastèque~Le ballon~Ne jamais tirer sur les deux.
L'ananas~La pizza~Le sujet qui a séparé plus de couples qu'Ikea.
L'oignon~Titanic~On pleure à la fin, alors qu'on était prévenus.
L'ail~La brosse à dents
Le café~Le réveil~Un seul des deux se fait pardonner.
Le champagne~Le vin~Tout dépend de qui paie.
La barbe à papa~Le Père Noël~Il y en a un des deux qui colle aux doigts.
Le pop-corn~Le feu
La soupe~La piscine~Dans les deux, quelqu'un a laissé un truc flotter.
La purée~La neige
La tour Eiffel~La statue de la Liberté
Versailles~Ikea~On se perd dans les deux, mais un seul a des bougies à 2 €.
Disneyland~L'aéroport~Trois heures de queue pour dix minutes en l'air.
Disneyland~La gare
La plage~La piscine~Dans les deux, quelqu'un a fait pipi.
Le désert~La plage~C'est une plage, mais avec une très longue marche.
Le volcan~La raclette~Ça coule, c'est chaud, et on en redemande.
La Lune~Le fromage~Aucune preuve du contraire.
Le supermarché~Disneyland~Avec des enfants, l'addition est la même.
La pharmacie~Le bar#boire~On en ressort toujours avec une solution.
L'école~La prison~Certains ont mis du temps à voir la différence.
L'hôpital~L'hôtel~Dans l'un, on vous réveille à 6 h. Dans l'autre aussi.
Le zoo~L'école
Le camping~La prison~Lit dur, douche commune, et on compte les jours.
Le camping~L'hôtel~Une seule de ces options abîme un couple.
Le cimetière~La bibliothèque~On y chuchote, et personne ne répond.
L'église~Le cinéma~On s'assoit, on se tait, quelqu'un ronfle.
Paris~Marseille~Débat clos. Non, il n'est pas clos.
New York~Las Vegas
Las Vegas~Le loto~On sait comment ça finit.
L'Italie~Les pâtes
Le Japon~Le sushi
La Belgique~Les frites~Résumé un peu rapide, mais pas faux.
La Suisse~La montre
Koh-Lanta~Le camping~La même chose, mais on vous paie.
Koh-Lanta~Fort Boyard~Dans l'un on a faim, dans l'autre on crie.
Fort Boyard~La prison~Au milieu de l'eau, avec un vieux monsieur qui pose des questions.
La Casa de Papel~Le loto~Deux façons de devenir riche. Une seule est légale.
Kaamelott~Game of Thrones~C'est pas faux.
Jurassic Park~Le zoo~L'un des deux respecte à peine les normes.
Les dents de la mer~La piscine~Depuis ce film, on vérifie quand même.
Star Wars~La Lune
Ratatouille~La souris#animal~L'un cuisine, l'autre se sert.
Retour vers le futur~La montre
Le téléphone~Le doudou~Les deux dorment sous l'oreiller. À tout âge.
La télévision~La cheminée~Toute la famille la regarde sans parler.
Le parapluie~Le parasol~Même objet. Tout dépend de la région.
Les lunettes~Le téléphone~On les cherche partout, et on les a sur soi.
Le canapé~La plage~Même activité : ne rien faire, mais allongé.
Le canapé~Le lit~Après le repas, plus aucune différence.
L'aspirateur~Le chien~L'un ramasse les miettes, l'autre a peur de lui.
Le balai~L'avion~Ça dépend de qui conduit.
La brosse à dents~Le balai~Même métier, pas la même pièce.
Le marteau~Le dentiste~On n'ose pas demander.
Le vélo~La moto
L'avion~Le moustique~Ils passent près de l'oreille toujours au mauvais moment.
La bougie~L'ampoule~L'une sent la vanille, l'autre sent la facture.
Le frigo~La télévision~On l'ouvre, on regarde, on referme, on recommence.
Le frigo~Le trésor~À deux heures du matin, c'est la même émotion.
La tente~Ikea~Dans les deux cas, la notice n'a servi à rien.
Le piano~Le frigo~On n'en parle qu'au moment du déménagement.
Le violon~Le chat~Même son, quand on débute.
Le biberon~La bière~Une seule question d'âge.
Le doudou~Le chien
Les ciseaux~Le coiffeur
Noël~Le loto~On déballe, on espère, on fait semblant d'être content.
Un mariage~Un enterrement~Même famille, mêmes disputes, meilleur buffet.
Un mariage~Le loto
Un anniversaire~Le Nouvel An~On vieillit dans les deux cas.
Le dentiste~Le plombier~Même phrase dans les deux cas : « ça va coûter un peu cher. »
Le coiffeur~Le jardinier~« On coupe un peu, juste les pointes. » Et puis plus rien.
L'électricien~Le Père Noël~On attend les deux toute la journée. Un seul finit par passer.
Le viking~Le pompier
Le football~Le théâtre~Surtout quand un joueur tombe.
Le judo~Le lit~On finit au tapis, mais pas dans le même état.
La pétanque~Le bowling~Dans les deux cas, il faut un verre dans l'autre main.
Le ski~Le patinage
Le Scrabble~Le professeur~« Ce mot n'existe pas. » « Si. »
La marelle~La Lune
La pluie~Le vent
La rose~Le cactus~Les deux piquent. Une seule se fait pardonner.
Le feu~La télévision
L'avocat#fruit~L'avocat#métier~L'un s'ouvre en deux. L'autre vous ouvre le portefeuille.
La glace#dessert~La glace#miroir~L'un des deux ne ment jamais sur le résultat de l'autre.
La souris#animal~La souris#ordinateur~Le chat s'intéresse aux deux.
La baguette#pain~La baguette#magie~« Une tradition bien cuite, s'il vous plaît. » « Accio. »
L'éclair#gâteau~L'éclair#orage~Celui au café disparaît plus vite.
La mousse#chocolat~La mousse#barbe~Ne pas confondre au dessert.
La grenade#fruit~La grenade#arme~Dans les deux cas, la cuisine est à refaire.
La moule#fruit de mer~Le moule#gâteau~Tout est dans le petit mot devant.
La pêche#fruit~La pêche#poisson~L'une a un noyau, l'autre a surtout des excuses.
La grue#chantier~La grue#oiseau
Le bouchon#bouteille~Le bouchon#voitures~Un des deux annonce une bonne soirée.
La religieuse#gâteau~La religieuse#couvent~Mange-la avec respect.
L'opéra#gâteau~L'opéra#musique
La bûche#gâteau~La bûche#bois~Ne pas mettre la mauvaise au four.
La batterie#musique~La batterie#voiture~Les voisins ne se plaignent que d'une seule.
La carte#jeu~La carte#pays~Papa ne sait lire aucune des deux.
La feuille#arbre~La feuille#papier
La pièce#monnaie~La pièce#théâtre
La mer#eau~La mère#famille~Elles sont calmes. Jusqu'au moment où elles ne le sont plus.
Le verre#boire~Le ver#terre~Ne jamais trinquer avec le mauvais.
Le pain#boulangerie~Le pin#arbre
Le cygne#oiseau~Le signe#panneau
Le seau#eau~Le saut#sport
Le porc#animal~Le port#bateaux
Le chêne#arbre~La chaîne#métal
Le bar#poisson~Le bar#boire~Tonton n'a hésité qu'une seconde.
Les lentilles#manger~Les lentilles#yeux~Trente ans que quelqu'un pose cette question à table.
Courir#sport~Courir#magasin~L'un fait perdre du poids. L'autre, de l'argent.
Le carrefour#route~Carrefour#magasin~Dans les deux, on tourne en rond et on s'énerve.
La pomme#fruit~La pomme#téléphone~Une seule coûte mille euros et se casse en tombant.
Le puma#animal~Puma#baskets~Les deux courent vite. Une seule est en promotion.
Le jaguar#animal~La Jaguar#voiture~Les deux boivent beaucoup.
Mars#planète~Le Mars#chocolat~Un seul des deux est habitable par tonton.
Au champ#agriculture~Auchan#magasin~Dans les deux cas, on revient avec des poireaux.
Blanche-Neige~La pomme#fruit~Aucune des deux n'a passé une bonne journée.
Cendrillon~Courir#magasin~Tout ça pour une chaussure.
L'escargot~La tortue
La vache~Le lion~Les deux dorment vingt heures. Un seul fait peur.
Le pigeon~L'avion~Les deux visent la voiture propre.
La valise~Le frigo~On ne sait jamais comment ça ferme.
Le football~L'église~On chante, on prie, et le dimanche est pris.
La boxe~Le Monopoly~Un seul des deux se joue avec des gants. C'est une erreur.
Le poker~La belote~Un seul se joue en silence.
Le rugby~Le supermarché~Surtout un samedi de soldes.
Halloween~Le dentiste~Trop de bonbons d'un côté, l'addition de l'autre.
Le clown~L'avocat#métier~L'un des deux porte une perruque.
Le magicien~L'avocat#métier~Avec les deux, votre argent disparaît.
La clé~Les lunettes~On les cherche partout, et on les a à la main.
Le barbecue~Le pompier~L'un finit parfois par appeler l'autre.
La raclette~Le métro~Même odeur, à l'heure de pointe.
L'écureuil~Le frigo~Des réserves pour tout l'hiver.
La guitare~Le feu~Il en faut un pour supporter l'autre.
`;
// Autres façons d'écrire un mot, acceptées quand on le devine.
const A = {"Dark Vador":["vador"],"Le Père Noël":["pere noel"],"Sherlock Holmes":["sherlock"],"La Reine des neiges":["elsa"],"Gaston Lagaffe":["gaston"],"Zidane":["zinedine zidane"],"Mbappé":["kylian mbappe"],"Charlie Chaplin":["charlot"],"Johnny Hallyday":["johnny"],"Elvis Presley":["elvis"],"La tour Eiffel":["eiffel"],"Disneyland":["disney"],"Versailles":["chateau de versailles"],"Les crêpes":["crepe"],"Les frites":["frite"],"Le hamburger":["burger"],"Les pâtes":["spaghetti"],"Le coca":["coca cola"],"L'huître":["huitres"],"Le hibou":["chouette"],"Star Wars":["la guerre des etoiles"],"La télévision":["tele"],"Le frigo":["refrigerateur"],"La clé":["cle"],"Un mariage":["mariage"],"Un anniversaire":["anniversaire"],"Le Nouvel An":["jour de l an"],"Le médecin":["docteur"],"Le professeur":["prof"],"Le football":["foot"],"La pétanque":["boules"],"McDonald's":["mcdo","mac do","macdonald"],"L'OM":["olympique de marseille","marseille"],"Le PSG":["paris saint germain","paris"],"Cristiano Ronaldo":["cr7","ronaldo"],"Messi":["lionel messi"],"Neymar":["neymar jr"],"Le Pepsi":["pepsi cola"],"L'ordinateur":["ordi","pc","ordinateur portable"],"Les Lego":["lego"],"Le shampoing":["shampooing"],"Un enterrement":["obseques","funerailles"],"Le ping-pong":["tennis de table","ping pong"],"Le patinage":["patin","patins a glace","patinoire"],"La pharmacie":["pharmacien"],"Le pain au chocolat":["chocolatine"],"Les pantoufles":["chaussons","charentaises"],"Le sac à dos":["sac"],"L'ampoule":["lampe"],"Le lapin de Pâques":["lapin"],"Frankenstein":["le monstre de frankenstein"],"Van Gogh":["vincent van gogh"]};
// Comment désigner un sens, quand les deux mots s'écrivent pareil.
const S = {"fruit de mer":"mer coquillage crustace","sport":"sport course jogging footing marathon athletisme","magasin":"magasin boutique chaussures supermarche courses marque","opérateur":"operateur telephone internet forfait marque","téléphone":"telephone iphone apple marque","route":"route croisement rond voiture","baskets":"baskets chaussures marque","planète":"planete espace ciel","agriculture":"agriculture ferme ble tracteur","football":"football foot sport","meubles":"meubles magasin canape","électroménager":"electromenager magasin marque","supermarché":"supermarche magasin courses","jeux":"jeux argent poker roulette","fruit":"fruit legume manger","métier":"metier justice tribunal droit loi juge","dessert":"dessert creme cornet manger","miroir":"miroir reflet","animal":"animal bete rongeur","ordinateur":"ordinateur informatique ordi clic","pain":"pain boulangerie","magie":"magie magique magicien sorcier","gâteau":"gateau patisserie dessert cuisine","orage":"orage foudre meteo ciel","chocolat":"chocolat dessert","barbe":"barbe raser rasage","arme":"arme guerre bombe explosif","poisson":"poisson peche canne","chantier":"chantier travaux construction engin","oiseau":"oiseau animal","bouteille":"bouteille vin liege","voitures":"voitures voiture route circulation embouteillage","couvent":"couvent soeur nonne eglise","musique":"musique instrument chant tambour","bois":"bois cheminee feu","voiture":"voiture auto pile","jeu":"jeu jouer cartes","pays":"pays geographie route plan","journal":"journal presse","arbre":"arbre foret automne","papier":"papier cahier ecrire","monnaie":"monnaie argent euro","théâtre":"theatre spectacle acteur","boire":"boire bistrot cafe comptoir","manger":"manger nourriture legume","yeux":"yeux oeil vue contact"};
const mot = x => { const [m, s = ''] = x.split('#'); return { x, m, s, a: A[x] || [], z: s ? [s, ...(S[s] || '').split(' ')].filter(Boolean) : [] }; };
export const PAIRES = D.trim().split('\n').map(l => { const [a, b, j = ''] = l.split('~'); return { a: mot(a), b: mot(b), j }; });
