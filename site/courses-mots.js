// Les petites phrases de « À table ! ». Elles ne parlent jamais d'une personne absente et ne touchent jamais à une information.
const M = {
  soir: ['Ce soir, c\'est écrit. Plus d\'excuse.', 'La question « on mange quoi ? » est officiellement interdite.', 'Mets le tablier, on dirait que tu sais faire.', 'Le frigo a validé le menu.'],
  vide: ['Une semaine vide. Les pâtes au beurre te regardent.', 'Rien de prévu. Le livreur de sushis vient de sourire.', 'Aucun repas. Même le chat a un meilleur planning.'],
  tient: ['Ça rentre dans le budget. Avec le sourire.', 'Sous le budget. Ne le dis pas trop fort, le caddie écoute.', 'Il reste de quoi prendre un dessert. Je dis ça.'],
  depasse: ['Un peu au-dessus. Le saumon se croit tout permis.', 'Ça dépasse. On enlève un plat, ou on enlève quelqu\'un ?', 'Le budget a toussé.'],
  liste: ['Ne fais pas les courses en ayant faim. C\'est comme ça qu\'on revient avec trois brioches.', 'Suis la liste. Le rayon biscuits n\'est pas sur la liste.', 'Un caddie, une liste, zéro détour. En théorie.'],
  fini: ['Tout est pris. Même le ticket est impressionné.', 'Liste terminée. Tu peux sortir la tête haute.', 'Mission accomplie. Et sans trois brioches ?'],
  paye: ['Rangé dans le placard. Enfin, dans l\'application. Pour le vrai, c\'est toi.', 'C\'est payé, c\'est noté. Il ne reste qu\'à porter les sacs.', 'Le frigo est de bonne humeur.'],
  placard: ['Placard vide. On entend l\'écho.', 'Rien ici. Même la mite est partie.'],
  finir: ['Il faut finir ça avant que ça ne se mette à parler.', 'Ça attend dans le frigo. Ça commence à s\'impatienter.'],
  cuit: ['Et voilà. Prends la photo avant qu\'il n\'en reste plus.', 'C\'est prêt. Appelle tout le monde trois fois, comme d\'habitude.', 'Chef, oui chef.'],
  cher: ['À ce prix-là, on le mange lentement.', 'On le regarde d\'abord, on le mange ensuite.'],
  pascher: ['Moins cher qu\'un café en terrasse.', 'Ton porte-monnaie te remercie.']
};
const vu = {}; export function mot(k, graine) { const L = M[k] || []; if (!L.length) return ''; if (graine != null) return L[Math.abs([...String(graine)].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)) % L.length]; let x; do x = L[Math.floor(Math.random() * L.length)]; while (L.length > 1 && x === vu[k]); return vu[k] = x; }
