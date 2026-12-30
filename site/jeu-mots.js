// Les duos du Faux Cousin : deux mots très connus qui partagent trois ou quatre indices évidents, et se séparent sur un autre. Trop proches (abeille et guêpe), la manche est injouable. Un joueur reçoit l'un, tous les autres reçoivent l'autre. « Mot#sens » : même mot, ou même son, mais pas le même sens. Le troisième morceau est la blague du verdict.
// Les deux mots d'une manche voyagent avec la partie : modifier cette liste ne change jamais une partie en cours.
const D = `
La baleine~Le requin~Un seul des deux mérite une musique qui fait peur.
Batman~Zorro~Deux hommes masqués qui sortent la nuit. Leurs mères s'inquiètent.
Batman~Dracula~Une cape, la nuit, et aucune vie sociale.
Superman~Le Père Noël~Les deux volent en rouge. Un seul vous juge toute l'année.
Tintin~Sherlock Holmes
Harry Potter~Le magicien~Un seul des deux a fait des études.
Voldemort~Le serpent~Même absence de nez.
Mickey~La souris#animal~L'un a son château. L'autre a votre placard.
Mario~Le plombier~Un seul des deux vient quand on l'appelle.
Sonic~Le hérisson~Le même, mais bien dans ses baskets.
Zorro~Le pirate
James Bond~Le notaire~Même costume. Pas les mêmes week-ends.
King Kong~Le gorille
Godzilla~Le lézard~Une simple question d'échelle.
Le Père Noël~Le facteur~Les deux passent chez tout le monde. Un seul a droit au petit verre.
Tarzan~Le singe~L'un des deux porte un slip.
Messi~Cristiano Ronaldo~Le débat a gâché plus de repas que la politique.
Mbappé~Zidane~Un sprint contre un coup de tête.
Elvis Presley~Johnny Hallyday
Louis XIV~Le roi~L'État, c'est l'imposteur.
Mozart~Beethoven
Charlie Chaplin~Louis de Funès~L'un ne parlait pas. L'autre, on aurait bien aimé.
L'OM~Le PSG~On ne dira pas lequel est l'imposteur. Mais on a tous une idée.
Le coca~Le café~Les deux empêchent de dormir. Surtout l'addition.
Le coca~Le Pepsi~« Vous avez du Coca ? » « Pepsi, ça ira ? » Non. Ça n'ira pas.
McDonald's~Le restaurant~On va dire que ça compte.
Ikea~Les Lego~Dans les deux cas, il manque une pièce.
Le chat~Le chien~L'un t'aime. L'autre te tolère.
Le loup~Le chien~Même famille. Comme vous.
Le cheval~La moto
La poule~L'œuf~Lequel était là en premier ? L'imposteur.
Le canard#animal~Le canard#journal
La girafe~La tour Eiffel~Vues d'en bas, c'est exactement pareil.
Le moustique~Le réveil~Même bruit, même heure, même envie de l'écraser.
L'escargot~La caravane~Lent, avec la maison sur le dos.
La tortue~Le lapin~Le plus lent a quand même été accusé.
Le hérisson~Le cactus~Ça pique, mais on les aime.
Le pingouin~Le notaire~Même costume. Même démarche.
Le hibou~Le réveil~Aucun des deux ne vous laisse dormir.
La raclette~Le barbecue~Une question de saison. Et de cholestérol.
Le couscous~La paella~Aucune des deux grands-mères ne pardonnera la comparaison.
Les crêpes~La pizza~Rond, plat, et il en reste toujours une ratée.
Les pâtes~Le riz~Il reste toujours trop de l'un, et jamais assez de l'autre.
Le miel~La moutarde~On ne se trompe qu'une fois.
L'ananas~La pizza~Le sujet qui a séparé plus de couples qu'Ikea.
Le café~Le réveil~Un seul des deux se fait pardonner.
Le champagne~Le vin~Tout dépend de qui paie.
La tour Eiffel~La statue de la Liberté
Disneyland~L'aéroport~Trois heures de queue pour dix minutes en l'air.
La plage~La piscine~Dans les deux, quelqu'un a fait pipi.
Le désert~La plage~C'est une plage, mais avec une très longue marche.
L'école~La prison~Certains ont mis du temps à voir la différence.
L'hôpital~L'hôtel~Dans l'un, on vous réveille à 6 h. Dans l'autre aussi.
Le camping~La prison~Lit dur, douche commune, et on compte les jours.
Le camping~L'hôtel~Une seule de ces options abîme un couple.
Le cimetière~La bibliothèque~On y chuchote, et personne ne répond.
L'église~Le cinéma~On s'assoit, on se tait, quelqu'un ronfle.
Paris~Marseille~Débat clos. Non, il n'est pas clos.
New York~Las Vegas
Las Vegas~Le loto~On sait comment ça finit.
Koh-Lanta~Le camping~La même chose, mais on vous paie.
Koh-Lanta~Fort Boyard~Dans l'un on a faim, dans l'autre on crie.
Fort Boyard~La prison~Au milieu de l'eau, avec un vieux monsieur qui pose des questions.
Kaamelott~Game of Thrones~C'est pas faux.
Jurassic Park~Le zoo~L'un des deux respecte à peine les normes.
Les dents de la mer~La piscine~Depuis ce film, on vérifie quand même.
Ratatouille~La souris#animal~L'un cuisine, l'autre se sert.
Le parapluie~Le parasol~Même objet. Tout dépend de la région.
Le canapé~Le lit~Après le repas, plus aucune différence.
La brosse à dents~Le balai~Même métier, pas la même pièce.
Le vélo~La moto
Le biberon~La bière~Une seule question d'âge.
Un mariage~Un enterrement~Même famille, mêmes disputes, meilleur buffet.
Un anniversaire~Le Nouvel An~On vieillit dans les deux cas.
Le dentiste~Le plombier~Même phrase dans les deux cas : « ça va coûter un peu cher. »
Le coiffeur~Le jardinier~« On coupe un peu, juste les pointes. » Et puis plus rien.
Le football~Le théâtre~Surtout quand un joueur tombe.
La pétanque~Le bowling~Dans les deux cas, il faut un verre dans l'autre main.
Le ski~Le patinage
La pluie~Le vent
La rose~Le cactus~Les deux piquent. Une seule se fait pardonner.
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
L'escargot~La tortue
Le football~L'église~On chante, on prie, et le dimanche est pris.
Le poker~La belote~Un seul se joue en silence.
Batman~Superman~Une cape chacun. Un seul met son slip par-dessus.
Astérix~Obélix~Il n'est pas gros, il est juste imposteur.
Dracula~Frankenstein
King Kong~Godzilla
Napoléon~Louis XIV~Deux hommes modestes.
Michael Jackson~Elvis Presley
Harry Potter~Voldemort~L'un a une cicatrice. L'autre n'a plus de nez.
Tarzan~Robin des Bois~Deux hommes en collants dans la forêt. Enfin, un seul en collants.
McDonald's~Burger King~La vraie guerre civile, c'est à 23 h, dans la voiture.
Nike~Adidas
Les Lego~Les Playmobil~Un seul des deux fait hurler à trois heures du matin.
Ikea~Castorama~Dans les deux cas, il manque une vis.
Peugeot~Ferrari~Quatre roues chacune. La comparaison s'arrête là.
Le dauphin~Le requin~On sourit aux deux. Pas pour les mêmes raisons.
Le lion~Le chat~Même caractère. L'un des deux dort sur votre lit.
Le loup~Le renard
Le cheval~L'âne~On n'accuse personne.
La vache~Le mouton
La poule~Le canard#animal
L'ours~Le panda
Le hérisson~L'écureuil~Dans les deux cas, on s'arrête en voiture.
Le hibou~La chauve-souris
Le moustique~L'araignée~Personne n'a voulu défendre l'imposteur.
La raclette~La fondue~Même odeur dans le salon pendant trois jours.
Les crêpes~Les gaufres
Le croissant~Le pain au chocolat~On ne dira pas chocolatine. On tient à la paix des ménages.
Le fromage~Le saucisson~L'apéro tient debout grâce à eux.
Le hamburger~Le kebab~Salade, tomate, imposteur.
Le hamburger~Le hot-dog
Le café~Le thé
La fraise~La cerise
L'ananas~La noix de coco
L'oignon~L'ail~L'un fait pleurer, l'autre fait fuir.
Le champagne~La bière~Tout dépend de qui paie.
La barbe à papa~Le pop-corn
La soupe~La purée
La tour Eiffel~L'Arc de triomphe
Disneyland~Le Parc Astérix
La montagne~Le volcan
La Lune~Le soleil
Le supermarché~Le marché
Le cinéma~Le théâtre
Le zoo~La ferme~Et la table du dimanche, un peu entre les deux.
L'aéroport~La gare
Le métro~Le bus
Paris~Londres
Rome~Venise
L'Italie~L'Espagne
Le Japon~La Chine
Le Brésil~Le Mexique
La Belgique~La Suisse~Du chocolat partout. On ne se plaint pas.
La Casa de Papel~Squid Game
Le téléphone~La télévision
La montre~Le réveil
L'aspirateur~Le balai~Personne ne s'est battu pour avoir l'un des deux.
L'échelle~L'escalier
L'avion~L'hélicoptère
Le frigo~Le four~On ouvre les deux pour regarder.
Le barbecue~La cheminée
La guitare~Le violon
Le doudou~Le biberon
Noël~Un anniversaire
Halloween~Le carnaval
Le pompier~Le policier~On est content d'en voir un. L'autre aussi. Bien sûr.
Le médecin~Le dentiste
Le clown~Le magicien
Le pirate~Le viking
Le football~Le rugby
Le tennis~Le ping-pong
Le judo~La boxe
Le Monopoly~Le Scrabble~Un seul a déjà provoqué un divorce.
Les échecs~Les dames
La pluie~La neige
`;
// Autres façons d'écrire un mot, acceptées quand on le devine.
const A = {"Dark Vador":["vador"],"Le Père Noël":["pere noel"],"Sherlock Holmes":["sherlock"],"La Reine des neiges":["elsa"],"Gaston Lagaffe":["gaston"],"Zidane":["zinedine zidane"],"Mbappé":["kylian mbappe"],"Charlie Chaplin":["charlot"],"Johnny Hallyday":["johnny"],"Elvis Presley":["elvis"],"La tour Eiffel":["eiffel"],"Disneyland":["disney"],"Versailles":["chateau de versailles"],"Les crêpes":["crepe"],"Les frites":["frite"],"Le hamburger":["burger"],"Les pâtes":["spaghetti"],"Le coca":["coca cola"],"L'huître":["huitres"],"Le hibou":["chouette"],"Star Wars":["la guerre des etoiles"],"La télévision":["tele"],"Le frigo":["refrigerateur"],"La clé":["cle"],"Un mariage":["mariage"],"Un anniversaire":["anniversaire"],"Le Nouvel An":["jour de l an"],"Le médecin":["docteur"],"Le professeur":["prof"],"Le football":["foot"],"La pétanque":["boules"],"McDonald's":["mcdo","mac do","macdonald"],"L'OM":["olympique de marseille","marseille"],"Le PSG":["paris saint germain","paris"],"Cristiano Ronaldo":["cr7","ronaldo"],"Messi":["lionel messi"],"Neymar":["neymar jr"],"Le Pepsi":["pepsi cola"],"L'ordinateur":["ordi","pc","ordinateur portable"],"Les Lego":["lego"],"Le shampoing":["shampooing"],"Un enterrement":["obseques","funerailles"],"Le ping-pong":["tennis de table","ping pong"],"Le patinage":["patin","patins a glace","patinoire"],"La pharmacie":["pharmacien"],"Le pain au chocolat":["chocolatine"],"Les pantoufles":["chaussons","charentaises"],"Le sac à dos":["sac"],"L'ampoule":["lampe"],"Le lapin de Pâques":["lapin"],"Frankenstein":["le monstre de frankenstein"],"Van Gogh":["vincent van gogh"]};
// Comment désigner un sens, quand les deux mots s'écrivent pareil.
const S = {"fruit de mer":"mer coquillage crustace","sport":"sport course jogging footing marathon athletisme","magasin":"magasin boutique chaussures supermarche courses marque","opérateur":"operateur telephone internet forfait marque","téléphone":"telephone iphone apple marque","route":"route croisement rond voiture","baskets":"baskets chaussures marque","planète":"planete espace ciel","agriculture":"agriculture ferme ble tracteur","football":"football foot sport","meubles":"meubles magasin canape","électroménager":"electromenager magasin marque","supermarché":"supermarche magasin courses","jeux":"jeux argent poker roulette","fruit":"fruit legume manger","métier":"metier justice tribunal droit loi juge","dessert":"dessert creme cornet manger","miroir":"miroir reflet","animal":"animal bete rongeur","ordinateur":"ordinateur informatique ordi clic","pain":"pain boulangerie","magie":"magie magique magicien sorcier","gâteau":"gateau patisserie dessert cuisine","orage":"orage foudre meteo ciel","chocolat":"chocolat dessert","barbe":"barbe raser rasage","arme":"arme guerre bombe explosif","poisson":"poisson peche canne","chantier":"chantier travaux construction engin","oiseau":"oiseau animal","bouteille":"bouteille vin liege","voitures":"voitures voiture route circulation embouteillage","couvent":"couvent soeur nonne eglise","musique":"musique instrument chant tambour","bois":"bois cheminee feu","voiture":"voiture auto pile","jeu":"jeu jouer cartes","pays":"pays geographie route plan","journal":"journal presse","arbre":"arbre foret automne","papier":"papier cahier ecrire","monnaie":"monnaie argent euro","théâtre":"theatre spectacle acteur","boire":"boire bistrot cafe comptoir","manger":"manger nourriture legume","yeux":"yeux oeil vue contact"};
const mot = x => { const [m, s = ''] = x.split('#'); return { x, m, s, a: A[x] || [], z: s ? [s, ...(S[s] || '').split(' ')].filter(Boolean) : [] }; };
export const PAIRES = D.trim().split('\n').map(l => { const [a, b, j = ''] = l.split('~'); return { a: mot(a), b: mot(b), j }; });
