# Erreurs à ne plus refaire
- Publier par Chrome sur le PC de Sam dépend de sa connexion. Solution durable : GitHub relié à Claude (add_repo push). Toujours réessayer add_repo avant Chrome.
- GitHub (page upload) : relire les références des boutons à chaque page, ne jamais quitter la page avant « arrivé ».
- Un seul envoi suffit désormais : code.tar.xz + srv + code.sha256 ensemble déclenchent l'installation.
- L'accueil n'attend jamais une donnée lourde : copie d'abord, frais ensuite.
- iPhone installé : le haut de l'écran (heure, batterie) doit prendre le fond de la page. Fond de html et body = fond de la page, jamais noir.
- Pas de porte dessinée à contours blancs, pas de menu dans une porte, pas de personnages dans l'ouverture.
- Toute phrase d'information est cliquable et mène à ce dont elle parle.
- Pas d'écran de chargement figé ou flou dans les jeux.

- 31/12 15:58 : ne jamais mettre en ligne un décor de remplacement moins beau que ce qui est promis (pièce avec cheminée) en attendant le film. Publier d'abord ce qui se voit.
- 31/12 16:26 : bandes sur les côtés de l'écran d'entrée : un dernier réglage fait APRÈS la dernière image de contrôle. Toute retouche, même d'une ligne, se regarde avant l'envoi.
- 31/12 16:10 : la page se rechargeait seule pendant l'usage à chaque publication. Réglé en v80 : version entière téléchargée à côté, appliquée à l'ouverture (sw.js « Versions entières », MAJ dans index.html, essai outils/majt.py).
- 31/12 16:52, INTERDIT ABSOLU : aucune entrée, aucun chargement, aucune explication faite d'un fond uni ou dégradé avec des émojis. Toujours de vraies images, de beaux fondus, et le décor derrière.
- 31/12 16:54 : toucher « Notre maison » ouvre la recherche de maisons, jamais une annonce directement.
- 31/12 16:50 : barre du haut des iPhone installés avant le plein écran. iOS la teint avec la couleur de fond de l'en-tête : toujours lui donner la couleur du haut de la page.
- 31/12 16:58 : la classe « .ent » (entrée animée) existait déjà pour les cartes d'annonces, tout se superposait dans Notre maison (v82 à v84). Désormais : essai styles.test.mjs, et fumee.py refuse tout élément qui recouvre une page. Regarder chaque rubrique en image avant l'envoi.
- 31/12 17:07, DIRECTION VALIDÉE POUR L'OUVERTURE : campagne d'été, lac, belle herbe verte, maison de pierre aux volets, vue basse, on avance et on ENTRE dans la maison, puis l'accueil avec cette même maison un peu floue derrière. Refusé : porte au lierre rouge, décor froid ou montagnard, animal collé sur l'accueil. Ne jamais changer d'ambiance sans qu'il le demande : améliorer celle qui lui plaît.
- 31/12 19:13 : ne jamais lancer un calcul sur GitHub avec plus de 15 machines : la publication attendait derrière.
- 31/12 v87 : ouverture refaite selon la direction validée (film calculé, 1080x2340, scène outils/film.py et adapte.py ; schémas de Toc Toc : outils/plans.py, pieces.py, assets.py). L'ancienne photo de chalet avec lama, moutons et montagnes est supprimée partout : ne plus jamais l'utiliser.
- 31/12 : l'interpolation d'images (minterpolate) déforme les pierres et la porte : jamais dans un film publié, calculer les vraies images intermédiaires.
- 31/12 20:11 (vidéo de Sam) : le film d'ouverture ne se jouait jamais sur son iPhone. Cause : sessionStorage survit à la fermeture d'une application posée sur l'écran d'accueil. Ne jamais s'en servir pour décider qu'une ouverture a « déjà été vue ». Deuxième cause : d'anciennes règles #ouv effaçaient l'image de départ (noir puis gris). Toujours essayer outils/ouv3.py : deux ouvertures de suite dans la même fenêtre, la seconde avec la vidéo refusée comme en batterie faible.
- 31/12 v92 : un nettoyage automatique des styles a coupé une règle au milieu d'un commentaire ; tout ce qui suivait était ignoré (lignes « Être prévenu » sans mise en forme). Un essai le refuse maintenant (styles.test.mjs). Après tout nettoyage de style, regarder l'accueil jusqu'en bas.
- 31/12 : iPhone posé sur l'écran d'accueil : la page annoncée fait 59 points de moins que l'écran quand elle ne défile pas. D'où la bande vide sous Toc Toc. Réglé par « posee » et « --trou » dans index.html. Essai : outils/iph.py.
- 31/12 : en batterie faible, toute vidéo est refusée et affiche un bouton de lecture. Ne jamais faire reposer une ouverture ou un décor sur une vidéo.
- 31/12 20:50, OUVERTURE VALIDÉE DANS SON PRINCIPE : courte (1,5 s), on avance vers la maison au bord du lac et elle devient la case « Notre maison ». Plus aucune vidéo : une image nette + son relief (outils/depart.py, relief.py, teinte.py), calculés en direct par la carte graphique (site/ouverture.js). Essai image par image : outils/ouv4.py largeur hauteur heure.
- 31/12 : ne jamais demander à la famille de retirer et remettre l'icône pour une mise à jour. La nouvelle version prend la place à l'arrivée si personne n'a rien touché, ou au retour après 5 minutes (index.html, « sage »). Essai : outils/auto.py.
- 31/12 20:50, TOC TOC : une page par rubrique, plein écran, jamais de défilement dans une page. Ville, note et vendeur seulement sur la première. Pas de dessin inventé (plans, lits, voitures, papiers) : vraies photos de l'annonce, vues aériennes IGN, vraies routes, vraies ventes. Essai de débordement sur 5 tailles : outils/deb.txt avec pg2.py (VRAI=1).
- 31/12 21:00 : réglages utiles de l'accueil en un seul bloc discret sous le message, jamais en texte brut.

## v96 : le clavier, le flou du haut, la bulle
- iOS 26 floute lui-même les 40 premiers points sous l'heure dans les applications posées sur l'écran d'accueil (« scroll edge effect »). Le réglage est figé à la pose de l'icône : aucun CSS ne l'enlève. On descend donc le contenu (`html.ios26 { --sat }`). Toujours utiliser `var(--sat)`, jamais `env(safe-area-inset-top)`.
- Aucun `backdrop-filter` : `net.css` les éteint tous. Une surface sous un texte est pleine.
- Le clavier : UN seul fichier, `clavier.js` (`--ph`, `--py`, `html.kb`). iOS pousse la page (offsetTop) puis garde l'ancienne hauteur. Toute zone de saisie fixe se cale sur `--ph` / `--py`, et son fond déborde vers le bas pour qu'on ne voie jamais ce qu'il y a derrière.
- `html` avait un fond gris bleu : visible sous toute page courte. Il suit maintenant le fond de la page.
- La bulle des jeux : ne jamais la poser sur une zone de saisie ; elle se déplace, se jette, et chaque jeu s'efface (`marque()` = numéro de la partie).
- Tests : `kb.py` (faux clavier iPhone et Android), `bul.py` (déplacer, jeter, effacer).

## v98 : ouverture, porte de Toc Toc, documents
- Ouverture : DEUX images (départ `lac3-p|l`, arrivée `gite2`) et leurs reliefs. Le calcul avance le long de chaque rayon (15 pas puis 5 moitiés), jamais par corrections successives : ça doublait le toit et étirait les volets derrière le lama. Là où une image ne voit pas (bord de relief), l'autre prend le relais. À la fin, c'est exactement la photo de la case : aucun décalage possible.
- Animaux : vraies photos posées dans la scène Blender (`outils/depart2.py`), ombres et reflets calculés. Toujours refaire les trois images ensemble (p, l, c).
- La case « Notre maison » n'a plus d'animation d'entrée pendant l'ouverture (`html.pose0`).
- Fond de l'accueil : `decor3-*`, ciel et lac nets SANS la maison (sinon deux maisons se voient).
- Entrée de Toc Toc : `porte.js`. Mesures écrites par `outils/porteimg.py`, ne pas les taper à la main.
- Documents : `papier.js` (outils + menu, liste, recettes), `avance-pdf.js` (jour de cuisine), `aliments.js`. Pas de `ctx.filter` : Safari l'ignore. Test : `outils/docs.py`.
- Une règle `!important` d'une feuille par univers (nappe.css) cachait la plaque Accueil dans les courses : toujours regarder les TROIS univers avant de publier.
- Veille : après l'élargissement à 4 h 50, un passage a dépassé 2 h 50 et GitHub l'a coupé AVANT l'enregistrement : tout était perdu. Les enquêtes (énergie, vue du ciel, zones) ont maintenant leur propre limite de temps (`finE`), et la machine dispose de 5 h 40. Ce qui n'est pas fait l'est au passage suivant.

## 1er janvier 2027 : ne plus jamais refaire une page qu'il aimait
- La page Courses avait été transformée en carrousel d'assiettes (v102). Refusé : « comme c'était avant, mais plus joli ». La page « Ma semaine » se lit en descendant : un grand plat par jour, son nom en italique, ses calories. Encre chaude, laiton, police Menu. On embellit, on ne change pas le principe.
- Pancarte émaillée « Accueil » refusée : un retour simple en verre clair, sans logo ni émoji.
- Noms de styles : sm* est pris par mondes.css (seuil). La page de la semaine utilise mns*.
- Une image en hauteur % dans un cadre qui n'a qu'un aspect-ratio vaut 0 : la poser en absolu.
- Une page que Sam aimait ne se remplace jamais : on l'embellit seulement (carrousel d'assiettes v102, refusé).
- Une petite image de contrôle ne suffit pas pour une police : vérifier les chiffres 2, 5 et 8 en taille réelle.
- Un relou coincé derrière un obstacle bloque la manche : toujours faire jouer un faux joueur sur plusieurs parties avant de publier.

- Rendu BD : `samples: 0`. Photos Wikimedia : largeurs standard seulement. Openverse, Unsplash, Pexels refusent les robots.

- cuisine.css manquait dans la liste de version.mjs : son numéro restait à 101, les téléphones gardaient l'ancienne feuille et « Ma semaine » s'affichait en texte brut (1er janvier, vu par Sam). version.mjs numérote maintenant TOUT et refuse de publier sinon. Mes essais ne le voyaient pas, car ils partent toujours d'un téléphone vide.
- « Ma semaine » : grandes photos qui défilent avec calories et protéines. Sam y tient, ne jamais la remplacer.

- Barre du bas absente, vide en bas, rubriques trop hautes (1er janvier, v115) : au démarrage l'iPhone peut annoncer une encoche de 0 et une page trop courte. Une seule mesure classait le téléphone en « barre » (vieille icône) pour toute la séance. index.html remesure maintenant sans arrêt et retient l'encoche connue (--sat0, --ecran). Essai : outils/ip2.py.
- Ouverture figée sur la dernière image (v115) : elle attendait le réseau (famille.json, annonces, nouvelle version à moitié arrivée). L'accueil ne doit JAMAIS attendre le réseau ; le service ouvre la version complète déjà présente, la nouvelle prend la place une fois entière. Essai : outils/svt.py. Aucune fenêtre ne s'ouvre avant la fin de l'ouverture.
