# Notre maison de famille

Un site que toute la famille ouvre avec un lien, sur téléphone ou ordinateur, partout. Un robot cherche de nouvelles annonces environ toutes les 4 heures.

## Pour la famille

1. Ouvrir le lien reçu et écrire son prénom. C'est tout.
2. Pour l'avoir comme une application : menu du navigateur, puis « Ajouter à l'écran d'accueil ».
3. Alertes, facultatif : installer l'application gratuite **ntfy**, appuyer sur **+**, saisir le nom du canal donné par la personne qui gère le site.

Le lien est privé : ne pas le publier. Il n'y a pas de mot de passe, donc toute personne qui a le lien peut entrer, sous n'importe quel prénom.

## Mise en ligne, une seule fois (environ 20 minutes, 0 €)

Deux comptes gratuits, pour une seule personne : GitHub et Google. Ne donner aucun moyen de paiement.

1. **Codes privés** : `node moteur/famille.mjs`. Les codes et les règles de la base vont dans `prive/`, qui n'est jamais publié.
2. **Espace famille** : sur console.firebase.google.com, créer un projet (offre Spark, sans Analytics), puis **Realtime Database**, Belgique, mode verrouillé. Copier l'adresse de la base dans `site/famille.json`. Dans l'onglet **Règles** : publier `prive/regles-ouverture.json`, ouvrir l'espace une fois (`PUT …/familles/CODE/ouvert.json` avec un nombre), puis publier `prive/regles-base.json`, qui interdit d'en ouvrir d'autres. Les règles ne contiennent pas le code.
3. **GitHub** : créer un dépôt **public** et vide, puis y envoyer ce dossier.
4. **Settings > Pages > Source** : « GitHub Actions ».
5. **Settings > Secrets and variables > Actions** : ajouter `NTFY_CANAL` et `FAMILLE_CODE` (valeurs dans `prive/famille.json`).
6. **Actions > Veille immobilière > Run workflow**.
7. Le lien à envoyer : `https://COMPTE.github.io/DEPOT/#f=CODE`.

## Pour la personne qui gère

- Critères, budget, secteur : `config.json`.
- Sites surveillés : `moteur/sources.mjs`.
- Lancer une recherche tout de suite : **Actions > Veille immobilière > Run workflow**.
- Essayer sur un ordinateur (Node 24 ou plus) : `node moteur/veille.mjs --deps=03`.
- Vérifier les règles de notation : `node --test moteur/essais.test.mjs`.
- Idées de la famille : onglet **Plus**, bouton « Copier le résumé », à coller à Claude pour les réaliser.
- Lien parti trop loin : effacer `prive/famille.json`, relancer les étapes 1 et 2, puis remplacer le secret GitHub. L'ancien lien ne marche plus et l'espace famille repart de zéro.

## À savoir

- La note vient du texte de l'annonce. Ce que l'annonce ne dit pas est marqué « À vérifier », jamais « Oui ».
- Les travaux sont des ordres de grandeur, pas des devis.
- Le bruit, les voisins et l'état réel se contrôlent sur place.
- Une mention « sous offre » écrite seulement sur la photo échappe au robot : un bouton de la fiche permet de le signaler à toute la famille.
- La date de mise en ligne est celle donnée par la page. À défaut, c'est la date où le robot a vu l'annonce pour la première fois, donc un minimum.
- Leboncoin, SeLoger, PAP et quelques autres interdisent les robots : le site ne les contourne pas. On ajoute leurs annonces dans « Ajouter ».
- Si une agence change son site, elle apparaît en erreur dans « Sites surveillés ».
- GitHub peut retarder un passage de plusieurs minutes, parfois en sauter un.
