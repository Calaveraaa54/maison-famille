// Les duos du faux cousin : deux mots très connus qui partagent trois ou quatre indices évidents, et se séparent sur un autre. Trop proches (abeille et guêpe), la manche est injouable. Un joueur reçoit l'un, tous les autres reçoivent l'autre. « Mot#sens » : même mot, ou même son, mais pas le même sens. Le troisième morceau est la blague du verdict.
// Les deux mots d'une manche voyagent avec la partie : modifier cette liste ne change jamais une partie en cours.
// Les thèmes drôles : ils sortent en premier.
const R = `
Le lama~Le chameau~Un seul crache quand on le contrarie. Non, les deux.
Le nasique~L'éléphant de mer~Même nez que tonton après l'apéro.
Le chihuahua~Le bouledogue~L'un aboie. L'autre ronfle.
Le komondor~La serpillière~On en a déjà rincé un par erreur.
Le caniche~Le mouton~Un seul a payé pour cette coupe.
Le chat sans poils~Le poulet cru~Vérifiez bien avant d'enfourner.
Le rat-taupe nu~La saucisse~Un seul va sur le barbecue. En principe.
Le dindon~Le paon~L'un fait la roue. L'autre fait Noël.
L'autruche~La danseuse de cancan~Mêmes plumes, mêmes jambes.
L'autruche~Le plumeau~Un seul court quand on ouvre la porte.
Le paresseux~La sieste~Toute ressemblance avec le dimanche est voulue.
Le phoque~La sieste~Toute la journée sur le ventre.
Le pigeon~Le touriste~Les deux mangent devant les monuments.
Le hamster~L'écureuil~Eux aussi stockent pour l'hiver. Dans les joues.
Le manchot~La serveuse~Même costume. Une seule attend un pourboire.
Le cochon d'Inde~La perruque~Un des deux est vivant. Le coiffeur hésite.
La limace~Le suppositoire~Personne n'en veut.
Le thermomètre~Le suppositoire~Même destination.
La brosse à toilettes~Le blaireau~Surtout, ne pas les ranger ensemble.
Le dentier~Le casse-noisette~Un seul passe la nuit dans un verre.
Le nain de jardin~Le casse-noisette~Aucun des deux ne paie de loyer.
Le slip~Le parachute~À partir d'une certaine taille, c'est pareil.
Les toilettes sèches~Le trône~On y réfléchit beaucoup.
Le pot de chambre~La soupière~Ne pas confondre à table.
Le coussin péteur~Le ballon~Un seul fait rire en se dégonflant.
Le camembert~Les chaussettes sales~Le chien n'a pas su les départager.
Le munster~Les pieds~Il y a débat, même les yeux ouverts.
Le tofu~L'éponge~Une question de sauce.
Le flamant gonflable~Le canard de bain~Deux oiseaux qui ne savent pas voler.
Le Manneken-Pis~Le tuyau d'arrosage~Même métier.
L'épouvantail~Le mannequin~Un seul fait fuir les gens. Lequel ?
Le concombre de mer~Le cornichon~Un seul va avec la raclette.
Le cactus~L'oursin~On ne s'assoit sur aucun des deux.
Le ronfleur~Le marteau-piqueur~Un seul s'arrête à midi.
Le clown~Le mime~L'un des deux a la politesse de se taire.
Le karaoké~Le chat qui miaule~Les voisins ont voté.
Le karaoké~L'âne~Fermez les yeux, écoutez.
Le yoga~Le Twister~On s'en relève rarement avec dignité.
Le pédalo~Le cygne~L'un des deux mord.
Le teckel~Le hot-dog~Surtout avec le petit manteau.
La vache~Le dalmatien~Même imprimé.
L'escargot~La caravane~Même vitesse sur l'A6.
Le coq~Le réveil~Un seul a un bouton pour l'arrêter.
Le lapin angora~La barbe à papa~Goûtez avant de caresser.
Le papier toilette~La barbe à papa~On en tire toujours trop.
Le pangolin~L'artichaut~Un seul se mange avec les doigts.
Le poisson-globe~Le ballon~Ne le vexez pas.
La taupe~Le mineur~Aucun des deux ne voit la sortie.
Le tatou~Le casque de vélo~Un seul marche tout seul.
La raie~Le plombier~On ne fera pas de commentaire.
Le poisson pané~Le lingot d'or~Le même prix, bientôt.
La bouse de vache~Le gâteau raté~On goûte par politesse.
Le cheval à bascule~Le rodéo~Même fin : par terre.
L'aspirateur~L'éléphant~Ça dépend du modèle.
Le poireau~Le parapluie~On les oublie dans le bus.
La courgette géante~La batte de baseball~Le jardinier est très fier.
Le spaghetti~Le lacet~On a tous un cousin qui a essayé.
Le kiwi~Le genou~Poilu, et personne ne sait comment l'éplucher.
`;
const D = `
La baleine~Le requin~Un seul des deux mérite une musique qui fait peur.
Batman~Zorro~Deux hommes masqués qui sortent la nuit. Leurs mères s'inquiètent.
Batman~Dracula~Une cape, la nuit, et aucune vie sociale.
Tintin~Sherlock Holmes
Harry Potter~Le magicien~Un seul des deux a fait des études.
Voldemort~Le serpent~Même absence de nez.
Mickey~La souris#animal~L'un a son château. L'autre a votre placard.
Mario~Le plombier~Un seul des deux vient quand on l'appelle.
Sonic~Le hérisson~Le même, mais bien dans ses baskets.
Zorro~Le pirate
King Kong~Le gorille
Godzilla~Le lézard~Une simple question d'échelle.
Le Père Noël~Le facteur~Les deux passent chez tout le monde. Un seul a droit au petit verre.
Tarzan~Le singe~L'un des deux porte un slip.
Messi~Cristiano Ronaldo~Le débat a gâché plus de repas que la politique.
Mbappé~Zidane~Un sprint contre un coup de tête.
Elvis Presley~Johnny Hallyday
Louis XIV~Le roi~L'État, c'est l'autre.
Mozart~Beethoven
Charlie Chaplin~Louis de Funès~L'un ne parlait pas. L'autre, on aurait bien aimé.
L'OM~Le PSG~On ne dira pas lequel est le faux cousin. Mais on a tous une idée.
Le coca~Le café~Les deux empêchent de dormir. Surtout l'addition.
Le coca~Le Pepsi~« Vous avez du Coca ? » « Pepsi, ça ira ? » Non. Ça n'ira pas.
McDonald's~Le restaurant~On va dire que ça compte.
Ikea~Les Lego~Dans les deux cas, il manque une pièce.
Le chat~Le chien~L'un t'aime. L'autre te tolère.
Le loup~Le chien~Même famille. Comme vous.
Le cheval~La moto
La poule~L'œuf~Lequel était là en premier ? Le faux cousin.
Le canard#animal~Le canard#journal
La girafe~La tour Eiffel~Vues d'en bas, c'est exactement pareil.
La tortue~Le lapin~Le plus lent a quand même été accusé.
Le hérisson~Le cactus~Ça pique, mais on les aime.
Le pingouin~Le notaire~Même costume. Même démarche.
La raclette~Le barbecue~Une question de saison. Et de cholestérol.
Le couscous~La paella~Aucune des deux grands-mères ne pardonnera la comparaison.
Les crêpes~La pizza~Rond, plat, et il en reste toujours une ratée.
Les pâtes~Le riz~Il reste toujours trop de l'un, et jamais assez de l'autre.
Le miel~La moutarde~On ne se trompe qu'une fois.
Le champagne~Le vin~Tout dépend de qui paie.
La tour Eiffel~La statue de la Liberté
La plage~La piscine~Dans les deux, quelqu'un a fait pipi.
Le désert~La plage~C'est une plage, mais avec une très longue marche.
L'école~La prison~Certains ont mis du temps à voir la différence.
L'hôpital~L'hôtel~Dans l'un, on vous réveille à 6 h. Dans l'autre aussi.
Le camping~La prison~Lit dur, douche commune, et on compte les jours.
Le camping~L'hôtel~Une seule de ces options abîme un couple.
Le cimetière~La bibliothèque~On y chuchote, et personne ne répond.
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
Le poker~La belote~Un seul se joue en silence.
Batman~Superman~Une cape chacun. Un seul met son slip par-dessus.
Astérix~Obélix~Il n'est pas gros, il est juste mal entouré.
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
Le moustique~L'araignée~Personne n'a voulu défendre le faux cousin.
La raclette~La fondue~Même odeur dans le salon pendant trois jours.
Les crêpes~Les gaufres
Le croissant~Le pain au chocolat~On ne dira pas chocolatine. On tient à la paix des ménages.
Le fromage~Le saucisson~L'apéro tient debout grâce à eux.
Le hamburger~Le kebab~Salade, tomate, faux cousin.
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
Spider-Man~Batman~L'un a les murs, l'autre a les moyens.
Superman~Spider-Man~Tous les deux en collants. Et personne ne dit rien.
Peter Pan~Robin des Bois~Même chapeau vert, même fournisseur.
Tarzan~Mowgli~Un slip pour deux.
Blanche-Neige~Cendrillon~Dans les deux cas, c'est elle qui fait le ménage.
Harry Potter~Gandalf~Un bâton, une barbe. Ou une cicatrice.
Gandalf~Le Père Noël~Barbe blanche, arrive quand il veut, repart sans dire au revoir.
Dark Vador~Voldemort~Aucun des deux n'est invité à Noël.
Mario~Sonic
Pikachu~Mario
Les Schtroumpfs~Avatar~Bleus tous les deux. Une question de taille.
Les Simpson~Bob l'éponge~Jaunes tous les deux. Un seul est carré.
Titeuf~Tintin~Tout se joue dans la mèche.
Titeuf~Gaston Lagaffe
Lucky Luke~Zorro
Lucky Luke~Astérix
Nemo~Les dents de la mer~Deux films avec un poisson. Un seul se regarde avec les petits.
Titanic~Les dents de la mer~Morale : restez sur la plage.
Le Petit Chaperon rouge~Blanche-Neige~Leçon commune : n'acceptez rien des inconnus.
Toy Story~Les Playmobil
Rocky~La boxe
Star Wars~Avatar
E.T.~Avatar
Stranger Things~E.T.~Des enfants à vélo et des parents qui ne voient rien.
Retour vers le futur~Star Wars
Intouchables~Bienvenue chez les Ch'tis
Le Dîner de cons~Les Visiteurs~Okay ! Enfin, on se comprend.
Les Bronzés~Camping
Le Père Noël est une ordure~Les Bronzés~La même bande. C'est cela, oui.
Questions pour un champion~Fort Boyard~Dans les deux, papi répond avant le candidat.
Friends~Plus belle la vie
Céline Dion~Édith Piaf~Une seule a coulé avec le bateau. Enfin, sa chanson.
Édith Piaf~Johnny Hallyday
Marilyn Monroe~Elvis Presley
Cléopâtre~Jeanne d'Arc
Napoléon~Christophe Colomb~L'un s'est trompé de continent, l'autre de saison.
Picasso~Van Gogh~À eux deux, il manque une oreille et tout est de travers.
Mbappé~Neymar
Messi~Neymar
Barbie~Cendrillon~Une chaussure perdue, dans les deux cas.
Lyon~Marseille
Nice~Barcelone
Le Louvre~Versailles
Le Louvre~Les pyramides~Une des deux a un vestiaire.
Lourdes~Le Mont-Saint-Michel
Le Canada~La Russie
Le Maroc~L'Égypte
Renault~Peugeot~La vraie politique, en famille, c'est ça.
Lamborghini~Ferrari
La quiche~La pizza
La quiche~La tarte aux pommes
Le citron~L'orange
Le melon~La pastèque
Le Nutella~La confiture
La mayonnaise~La moutarde
Le beurre~Le fromage
Les chips~Les frites
L'huître~La moule#fruit de mer
Le chameau~Le cheval
La mouche~Le moustique
Le papillon~La mouche
La limace~L'escargot~Une des deux n'a pas fini de payer la maison.
Le zèbre~Le cheval~L'un des deux est resté en pyjama.
Le rhinocéros~L'éléphant
Le tigre~Le chat
Le cochon~Le sanglier~Le même, avec moins de bonnes manières.
Le perroquet~Le pigeon
Le marteau~Le tournevis
La fourchette~Le couteau
La clé~Le cadenas
Le camion~Le bus
Pâques~Noël
La galette des rois~La bûche#gâteau
Le Tour de France~Les Jeux olympiques
Le golf~La pétanque~Même sport. Pas le même apéritif.
Le piano~La guitare
Le cache-cache~La marelle
L'électricien~Le plombier~Ils passent tous les deux entre 8 h et 18 h.
Le maçon~Le plombier
La tulipe~La rose
L'orage~Le volcan
La tente~La caravane
`;
// Autres façons d'écrire un mot, acceptées quand on le devine.
const A = {"Dark Vador":["vador"],"Le Père Noël":["pere noel"],"Sherlock Holmes":["sherlock"],"La Reine des neiges":["elsa"],"Gaston Lagaffe":["gaston"],"Zidane":["zinedine zidane"],"Mbappé":["kylian mbappe"],"Charlie Chaplin":["charlot"],"Johnny Hallyday":["johnny"],"Elvis Presley":["elvis"],"La tour Eiffel":["eiffel"],"Disneyland":["disney"],"Versailles":["chateau de versailles"],"Les crêpes":["crepe"],"Les frites":["frite"],"Le hamburger":["burger"],"Les pâtes":["spaghetti"],"Le coca":["coca cola"],"L'huître":["huitres"],"Le hibou":["chouette"],"Star Wars":["la guerre des etoiles"],"La télévision":["tele"],"Le frigo":["refrigerateur"],"La clé":["cle"],"Un mariage":["mariage"],"Un anniversaire":["anniversaire"],"Le Nouvel An":["jour de l an"],"Le médecin":["docteur"],"Le professeur":["prof"],"Le football":["foot"],"La pétanque":["boules"],"McDonald's":["mcdo","mac do","macdonald"],"L'OM":["olympique de marseille","marseille"],"Le PSG":["paris saint germain","paris"],"Cristiano Ronaldo":["cr7","ronaldo"],"Messi":["lionel messi"],"Neymar":["neymar jr"],"Le Pepsi":["pepsi cola"],"L'ordinateur":["ordi","pc","ordinateur portable"],"Les Lego":["lego"],"Le shampoing":["shampooing"],"Un enterrement":["obseques","funerailles"],"Le ping-pong":["tennis de table","ping pong"],"Le patinage":["patin","patins a glace","patinoire"],"La pharmacie":["pharmacien"],"Le pain au chocolat":["chocolatine"],"Les pantoufles":["chaussons","charentaises"],"Le sac à dos":["sac"],"L'ampoule":["lampe"],"Le lapin de Pâques":["lapin"],"Frankenstein":["le monstre de frankenstein"],"Van Gogh":["vincent van gogh"]};
// Comment désigner un sens, quand les deux mots s'écrivent pareil.
const S = {"fruit de mer":"mer coquillage crustace","sport":"sport course jogging footing marathon athletisme","magasin":"magasin boutique chaussures supermarche courses marque","opérateur":"operateur telephone internet forfait marque","téléphone":"telephone iphone apple marque","route":"route croisement rond voiture","baskets":"baskets chaussures marque","planète":"planete espace ciel","agriculture":"agriculture ferme ble tracteur","football":"football foot sport","meubles":"meubles magasin canape","électroménager":"electromenager magasin marque","supermarché":"supermarche magasin courses","jeux":"jeux argent poker roulette","fruit":"fruit legume manger","métier":"metier justice tribunal droit loi juge","dessert":"dessert creme cornet manger","miroir":"miroir reflet","animal":"animal bete rongeur","ordinateur":"ordinateur informatique ordi clic","pain":"pain boulangerie","magie":"magie magique magicien sorcier","gâteau":"gateau patisserie dessert cuisine","orage":"orage foudre meteo ciel","chocolat":"chocolat dessert","barbe":"barbe raser rasage","arme":"arme guerre bombe explosif","poisson":"poisson peche canne","chantier":"chantier travaux construction engin","oiseau":"oiseau animal","bouteille":"bouteille vin liege","voitures":"voitures voiture route circulation embouteillage","couvent":"couvent soeur nonne eglise","musique":"musique instrument chant tambour","bois":"bois cheminee feu","voiture":"voiture auto pile","jeu":"jeu jouer cartes","pays":"pays geographie route plan","journal":"journal presse","arbre":"arbre foret automne","papier":"papier cahier ecrire","monnaie":"monnaie argent euro","théâtre":"theatre spectacle acteur","boire":"boire bistrot cafe comptoir","manger":"manger nourriture legume","yeux":"yeux oeil vue contact"};
const mot = x => { const [m, s = ''] = x.split('#'); return { x, m, s, a: A[x] || [], z: s ? [s, ...(S[s] || '').split(' ')].filter(Boolean) : [] }; };
const lireD = (t, r) => t.trim().split('\n').filter(Boolean).map(l => { const [a, b, j = ''] = l.split('~'); return { a: mot(a), b: mot(b), j, r }; });
export const PAIRES = [...lireD(R, 1), ...lireD(D, 0)];
