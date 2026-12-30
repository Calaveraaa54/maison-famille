// Est-ce vraiment une maison à habiter ? Un commerce, un local, un entrepôt, un immeuble de rapport, un appartement ou un terrain nu n'ont rien à faire ici, même rangés par l'agence dans « maison ».
const net = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’`]/g, "'"), mots = t => net(t).replace(/[-_+/]+/g, ' ');
const NON = /\b(?:fonds? de commerces?|murs? (?:et fonds?|commercia\w+)|loca(?:l|ux) (?:commercia\w+|professionnel\w*|d'activites?|industriel\w*|artisana\w*)|parcs? d'? ?activites?|entrepots?|hangars?|bureaux|immeubles?|appartements?|viager|terrains? a batir|terrain constructible|garages? a vendre|box|parking|peniche|mobil ?homes?|chalet demontable|residence de tourisme|ehpad|cession de bail|droit au bail|a louer)\b/;
const OUI = /\b(?:maisons?|villas?|fermes?|fermettes?|longeres?|proprietes?|pavillons?|manoirs?|corps de ferme|bourgeoise|chaumieres?|moulins?|mas|chateau)\b/;
// Rend la raison si ce n'est pas une maison, sinon ''. Le titre et l'adresse de l'annonce d'abord, puis la première phrase du texte.
export function pasMaison({ titre = '', urls = [], texte = '' }) {
  const T = mots(titre), U = mots(urls.map(u => { try { return new URL(u).pathname; } catch { return u; } }).join(' ')), D = net(texte).slice(0, 170);
  const dit = (z, re = NON) => z.match(re)?.[0] || '';
  if (dit(T) && !(OUI.test(T) && /\b(?:garages?|hangars?|entrepots?|bureaux|parking|box)\b/.test(dit(T)))) return dit(T);
  if (/\b(?:fonds? de commerce|loca(?:l|ux) (?:commercia|professionnel|d'? ?activite)|immeuble|entrepot|appartement|cession de bail)/.test(U)) return dit(U) || 'local';
  if (/^\s*autre\b/.test(T) && !OUI.test(D)) return 'type inconnu';
  const m = D.match(/\b(?:fonds? de commerce|loca(?:l|ux) (?:commercia\w+|professionnel\w*)|immeuble (?:de rapport|a usage|comprenant|compose|commercial|mixte|locatif)|murs commerciaux|entrepots?|en viager|viager occupe|bar[ -]?restaurant|restaurant a vendre|hotel a vendre)\b/);
  return m && !/\b(?:ancien|ancienne|ex|a cote|proche|proximite)\b[^.]{0,25}$/.test(D.slice(0, m.index)) ? m[0] : '';
}
