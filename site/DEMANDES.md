
# Jeu de survie « La nuit des relous » : refonte complète en pixel art (message du 1er janvier 2027, 02:18)
À faire APRÈS l'ouverture (#31), sans rien redemander. Remplace toute la direction 3D.
- 2D pixel art, vraie direction artistique, sols / textures / maisons / biomes différents et cohérents, beaux effets visuels. S'inspirer des vrais jeux du genre (hero shooter / survivors).
- Déplacement : stick visible qui apparaît là où le doigt se pose et montre la direction, n'importe où sur l'écran ; on ne bouge pas « en cercle ».
- Chargement, ouverture, arrivée en cours : astuces et mini tutos, jamais une simple image avec un texte.
- Tutoriel très simple, dans le monde : zone à atteindre, traits au sol à suivre, puis tuer un ennemi, puis une amélioration.
- Améliorations : UNE seule à chaque montée de niveau. Jamais trois. Jamais six niveaux en une manche. Bonus doux et progressifs (vitesse, dégâts, cadence), jamais violents.
- Difficulté : commence doucement, monte crescendo, équilibrée ; un joueur qui bouge bien et reste loin ne doit PAS être touché ; ennemis rapides plus tard, types vraiment différents (dont de zone). Pas trop facile à se relever.
- Personnages pixel art animés, tous différents, compétences propres ; compétences bien visibles, icônes parlantes : vert et plus = soin, rouge = attaque, etc. Pas de ronds moches en bas à droite.
- Ennemis très variés ; mini boss = 2 schémas d'attaque, boss = 3 ou 4, de près et de loin ; barre de vie du boss fixée en haut, belle ; barres de vie lisibles sur soi et sur les alliés.
- Allié hors de l'écran : flèche au bord qui indique sa position ; rien s'il est visible.
- Répliques dans le style du jeu, le temps de les lire, sans cacher l'écran. (jamais de tontons)
- Accueil du jeu : par onglets / étapes, choix du personnage rapide et beau (glisser), amélioration du personnage sur la même page ; rien à chercher.
- 1 à 8 joueurs, arrivée à n'importe quel moment au stade de la partie, à zéro amélioration ; difficulté adaptée au nombre.
- Autres jeux : chacun sa vraie direction artistique, 2D ou 3D selon ce qui est le plus juste ; au plus simple et pertinent.

## État au 1er janvier 2027, 03h20
- EN LIGNE v103. En préparation v104 = ouverture vue de haut. Sources : /home/claude/rendu/pays (Blender pays.py, tout.sh tourne seul, journal tout.log, fini-*), /home/claude/rendu/ciel (nuages), /home/claude/rendu/vues (vues.py p|l soleil,nuit,gris ; fixes.py case|ciel|lac|depart ; index.py ; assembler.py ; ouv.src.js). Quand tout.log dit FINI : python3 vues.py p soleil,nuit,gris ; idem l ; fixes.py case, ciel, lac, depart ; index.py ; assembler.py ; images depart/*.jpg (écran de lancement iPhone) ; essais ouv4.py (TEMPS=pluie, heure 23) ; publier 104. Identité verte « Maisons » (mondes.css) part avec.
- Jeu pixel art (v105) : /home/claude/pixel (pix.py moteur, heros.py, relous.py, chefs.py, decor.py, atlas.py -> site/jeux/pixel/*.webp + planches.json).
