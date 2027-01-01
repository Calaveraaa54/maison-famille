// Répertoire des sources. « pages(n) » donne l'adresse de la page n ; « re » reconnaît le lien d'une annonce.
const DEP = {
  '03': { s: 'allier', c21: 'd-03_allier' }, '63': { s: 'puy-de-dome', c21: 'd-63_puy_de_dome' },
  '23': { s: 'creuse', c21: 'd-23_creuse' }, '15': { s: 'cantal', c21: 'd-15_cantal' },
  '19': { s: 'correze', c21: 'd-19_correze' }, '87': { s: 'haute-vienne', c21: 'd-87_haute_vienne' },
  '43': { s: 'haute-loire', c21: 'd-43_haute_loire' }, '42': { s: 'loire', c21: 'd-42_loire' }
};
// « Fais-moi rêver » : le même moteur, dans d'autres départements, avec les sources lisibles partout.
const LOIN = { '18': 'cher', '46': 'lot', '48': 'lozere', '08': 'ardennes', '12': 'aveyron', '16': 'charente', '22': 'cotes-d-armor', '24': 'dordogne', '29': 'finistere', '32': 'gers', '36': 'indre', '50': 'manche', '52': 'haute-marne', '53': 'mayenne', '55': 'meuse', '56': 'morbihan', '58': 'nievre', '61': 'orne', '65': 'hautes-pyrenees', '70': 'haute-saone', '71': 'saone-et-loire', '72': 'sarthe', '79': 'deux-sevres', '86': 'vienne', '88': 'vosges', '89': 'yonne' };
const GRANDS = { '18': 'd-18_cher', '36': 'd-36_indre', '58': 'd-58_nievre', '71': 'd-71_saone_et_loire', '46': 'd-46_lot', '48': 'd-48_lozere', '12': 'd-12_aveyron', '16': 'd-16_charente', '86': 'd-86_vienne' };
const seo = (id, nom, base, re, plus = {}) => ({ id, nom, type: 'agence', pages: n => n === 1 ? base : `${base}?page=${n}`, re, ...plus });
const lbi = (id, nom, site, ville) => ({ id, nom, ville, type: 'agence', pages: n => `${site}/vente/${n}`, re: /^(?:https?:\/\/[^/]+)?\/vente\/\d+-[^/]+\/(?!appartement|duplex|immeuble|loft|terrain|garage|parking|commerce|local|bureau|fonds|studio)[^/]+\/(?:t\d+\/)?\d+-/, maxPages: 15, prixListe: false, commune: /\/vente\/\d+-([a-z-]+)\// });

export function sources(deps) {
  const L = [];
  for (const d of deps) {
    const loin = !DEP[d], x = DEP[d] || LOIN[d] && { s: LOIN[d] }; if (!x) continue; const v = `${x.s}-${d}`;
    L.push({ id: 'notaires-' + d, nom: 'Notaires de France', type: 'notaires', dep: d, api: n => `https://www.immobilier.notaires.fr/pub-services/inotr-www-annonces/v1/annonces?departements=${d}&typeTransactions=VENTE&typeBiens=MAI&page=${n}&parPage=20` });
    L.push({ id: 'lesiteimmo-' + d, nom: 'LeSiteImmo', type: 'portail', dep: d, pages: n => `https://www.lesiteimmo.com/acheter/maison/${v}${n > 1 ? '?page=' + n : ''}`, re: /^\/acheter\/maison[^/]*\/[^/]+-\d{5}\/\d+$/, maxPages: 90 });
    L.push({ id: 'paruvendu-' + d, nom: 'ParuVendu', type: 'portail', dep: d, pages: n => `https://www.paruvendu.fr/immobilier/vente/maison/${v}/${n > 1 ? '?p=' + n : ''}`, re: /^\/immobilier\/vente\/(?:maison|villa|ferme|propriete|pavillon|longere)[^/]*\/\d{8,}[A-Z]\w+$/, maxPages: 5, communes: new RegExp(`^/immobilier/vente/maison/[a-z-]+-${d}\\d{3}/$`) });
    L.push({ id: 'iad-' + d, nom: 'iad France', type: 'réseau', dep: d, pages: n => `https://www.iadfrance.fr/annonces/${v}/vente/maison${n > 1 ? '?page=' + n : ''}`, re: /^\/annonce\/maison-vente-/, prixAvant: true, maxPages: 40 });
    L.push({ id: 'safti-' + d, nom: 'SAFTI', type: 'réseau', dep: d, pages: n => `https://www.safti.fr/annonces/achat/maison/${v}${n > 1 ? '?page=' + n : ''}`, re: /^\/annonces\/achat\/maison\/[^/]+-\d{5}\/\d+$/, maxPages: 30 });
    // Passe « plus loin » (moteur/large.mjs) : les départements voisins, avec les grands réseaux en plus.
    if (loin && process.env.LARGE && GRANDS[d]) { L.push({ id: 'century21-' + d, nom: 'Century 21', type: 'réseau', dep: d, pages: n => `https://www.century21.fr/annonces/achat-maison/${GRANDS[d]}/${n > 1 ? `page-${n}/` : ''}`, re: /^\/trouver_logement\/detail\/\d+\/$/, maxPages: 30 }); L.push({ id: 'fnaim-' + d, nom: 'FNAIM (agences adhérentes)', type: 'portail', dep: d, depart: `https://www.fnaim.fr/liste-annonces-immobilieres/17-acheter-maison-${v}.htm`, fnaim: true, re: /^\/annonce-immobiliere\/\d+\/17-acheter-/, maxPages: 45 }); L.push({ id: 'transaxia-' + d, nom: 'Transaxia', type: 'réseau', dep: d, pages: n => `https://transaxia.fr/recherche?type_offre=2&code_postal=${d}&prix2=150000&page=${n}`, re: /transaxia\.fr\/immobilier-[^/]+\/(?:maison|fermette|propriete|chateau|grange)/, maxPages: 15 }); continue; }
    if (loin) { L.splice(-5, 5, ...L.slice(-5).filter(y => /^(?:notaires|iad|safti)-/.test(y.id)).map(y => ({ ...y, maxPages: Math.min(y.maxPages || 40, 25) }))); continue; }
    L.push({ id: 'century21-' + d, nom: 'Century 21', type: 'réseau', dep: d, pages: n => `https://www.century21.fr/annonces/achat-maison/${x.c21}/${n > 1 ? `page-${n}/` : ''}`, re: /^\/trouver_logement\/detail\/\d+\/$/, maxPages: 30 });
    L.push({ id: 'fnaim-' + d, nom: 'FNAIM (agences adhérentes)', type: 'portail', dep: d, depart: `https://www.fnaim.fr/liste-annonces-immobilieres/17-acheter-maison-${v}.htm`, fnaim: true, re: /^\/annonce-immobiliere\/\d+\/17-acheter-/, maxPages: 45 });
    L.push({ id: 'safer-' + d, nom: 'SAFER (Propriétés rurales)', type: 'rural', dep: d, pages: n => `https://www.proprietes-rurales.com/recherche?k%5B%5D=${d}`, re: /\/immobilier\/.*-fr_VN\d+\.htm/, maxPages: 1 });
    L.push({ id: 'transaxia-' + d, nom: 'Transaxia', type: 'réseau', dep: d, pages: n => `https://transaxia.fr/recherche?type_offre=2&code_postal=${d}&prix2=150000&page=${n}`, re: /transaxia\.fr\/immobilier-[^/]+\/(?:maison|fermette|propriete|chateau|grange)/, maxPages: 15 });
  }
  if (deps.includes('03')) L.push(
    { ...seo('jouan', 'Jouan Immobilier (Gannat, Varennes, Cosne…)', 'https://immocentrefrance.fr/fr/ventes', /^\/fr\/propriete\/vente\+(?:maison|ferme|propriete|villa|batiment)/), commune: /vente\+[^+]+\+([^+]+)\+/, ville: 'Gannat', maxPages: 40 },
    { ...seo('laforet-moulins', 'Laforêt Moulins', 'https://www.laforet.com/agence-immobiliere/moulins/acheter', /\/acheter\/[^/]+\/maison-/), ville: 'Moulins', maxPages: 8 },
    { ...seo('orpi-montmarault', 'Orpi Montmarault', 'https://www.orpi.com/montmarault/acheter/biens-en-vente', /annonce-vente-maison/), ville: 'Montmarault', maxPages: 8, prixListe: false, commune: /-t\d+-(.+-\d{5})-/ },
    { ...seo('orpi-promissimo', 'Orpi Promissimo', 'https://www.orpi.com/promissimo/acheter/biens-en-vente', /annonce-vente-maison/), ville: 'Montluçon', maxPages: 8, prixListe: false, commune: /-t\d+-(.+-\d{5})-/ },
    { ...seo('orpi-vallon', 'Orpi Vallon-en-Sully', 'https://www.orpi.com/allinimmobiliervallon/acheter/biens-en-vente', /annonce-vente-maison/), ville: 'Vallon-en-Sully', maxPages: 8, prixListe: false, commune: /-t\d+-(.+-\d{5})-/ },
    { ...seo('orpi-steloy', 'Orpi Combrailles', 'https://www.orpi.com/steloy/acheter/biens-en-vente', /annonce-vente-maison/), ville: 'Saint-Éloy-les-Mines', maxPages: 8, prixListe: false, commune: /-t\d+-(.+-\d{5})-/ },
    { ...seo('nagep', 'Nagep Immobilier', 'https://www.nagepimmobilier.com/vente-maison.html', /^\/?vente-(?:maison|ferme|propriete)[^/]*-\d-\d+v\d+m\.html/), ville: 'Ébreuil', maxPages: 1 },
    { ...seo('mamaison', 'Ma Maison en France', 'https://www.mamaisonenfrance.com/bien.php', /^detail_bien\.php\?id=\d+/), prixListe: false, ville: 'Allier', maxPages: 6 },
    { ...seo('ducs', 'Agence des Ducs', 'https://www.agencedesducs.fr/ventes', /^\/(?=[^/]*(?:maison|pavillon|ferme|longere|propriete))[a-z0-9-]+$/), prixListe: false, ville: 'Moulins', maxPages: 1 },
    { ...seo('mary', 'Agence Mary', 'https://agence-mary.fr/wp-json/wp/v2/annonce?per_page=100', /\/annonce\/vente-(?:maison|propriete|villa|ferme)/), ville: 'Vichy', maxPages: 1, plan: true },
    { ...seo('rembert', 'Agence Rembert', 'https://www.agencerembert.com/ventes.asp', /^\/annonce\/vente-(?:maison|propriete|villa)-.+-V\w+\.asp/), ville: 'Vichy', maxPages: 1 },
    { ...seo('lagrue', 'Agence Lagrue', 'https://www.lagrue-immobilier.com/', /^\/?vente-maison/), ville: 'Vichy', maxPages: 1 },
    { ...seo('vichyssoise', 'Vichyssoise Immo', 'https://vichyssoise-immo.com/estate-sitemap.xml', /\/annonces\/(?:maison|propriete|villa)\/[^/]+\/[^/]+/), ville: 'Vichy', maxPages: 1, plan: true },
    lbi('metenier', 'Agence Métenier', 'https://www.agence-metenier.com', 'Varennes-sur-Allier'),
    lbi('falchetto', 'Falchetto Immobilier', 'https://www.falchetto-immobilier.com', 'Jaligny-sur-Besbre'),
    lbi('vernet', 'Vernet Immo', 'https://www.vernetimmo.com', 'Le Vernet'),
    lbi('bellerive', 'Bellerive Immo', 'https://www.belleriveimmo.fr', 'Bellerive-sur-Allier'),
    lbi('residence', 'Agence Résidence', 'https://www.agence-residence.fr', 'Vichy'),
    lbi('partenaires', 'Immo Partenaires', 'https://www.immopartenaires.fr', 'Vichy'),
    { ...lbi('actice', 'Actice Immobilier', 'https://www.immobilier-vichy.fr', 'Vichy'), commune: /\/vente\/\d+-[^/]+\/\d+-([^/]+)\//, re: /\/vente\/\d+-[^/]+\/\d+-[^/]+\/[^/]+\/\d+-(?:maison|propriete|villa|ferme|longere)/ }
  );
  // Orpi publie toutes ses maisons par département, agences locales comprises. Les Clefs de chez moi rassemble des centaines de petites agences, commune par commune.
  const ORPI = { '03': 'allier', '63': 'puy-de-dome', '23': 'la-creuse-et-gueret', '15': 'cantal', '19': 'correze', '87': 'haute-vienne', '43': 'haute-loire', '42': 'loire' };
  for (const d of deps) if (DEP[d]) {
    // Réseaux et franchises lus par département. Leur règlement pour les robots est vérifié à chaque passage.
    for (const [id, nom, site] of [['capi', 'Capifrance', 'https://www.capifrance.fr'], ['optim', 'OptimHome', 'https://www.optimhome.com']]) L.push({ id: id + '-' + d, nom, type: 'réseau', dep: d, pages: n => `${site}/fr/immobilier/vente/maison/${DEP[d].s}${n > 1 ? '?page=' + n : ''}`, re: /\/fr\/immobilier\/vente\/maison\/[^/]+\/[^/]+\/\d+$/, maxPages: 15, prixListe: false, commune: /\/vente\/maison\/([^/]+)\// });
    L.push({ id: 'guyhoquet-' + d, nom: 'Guy Hoquet', type: 'réseau', dep: d, pages: () => `https://www.guy-hoquet.com/achat-immobilier/${DEP[d].s}/maison-vendre`, re: /\/achat-vente\/maison-\d+-pieces?-[^/]+-\d{5}-/, maxPages: 1, prixListe: false, commune: /\/maison-\d+-pieces?-(.+-\d{5})-/ });
    L.push({ id: 'ladresse-' + d, nom: "L'Adresse", type: 'réseau', dep: d, pages: n => `https://www.ladresse.com/recherche/achat/maison/${DEP[d].s}-${d}${n > 1 ? '?page=' + n : ''}`, re: /\/annonce\/achat\/maison\/[^/]+-\d{5}\/\d+$/, maxPages: 6, prixListe: false, commune: /\/achat\/maison\/([^/]+-\d{5})\// });
    L.push({ id: 'orpidep-' + d, nom: 'Orpi', type: 'réseau', dep: d, pages: n => `https://www.orpi.com/annonces-immobilieres-${ORPI[d]}/vente-maison/${n > 1 ? '?page=' + n : ''}`, re: /annonce-vente-maison/, maxPages: 30, prixListe: false, commune: /-t\d+-(.+-\d{5})-/ });
    L.push({ id: 'clefs-' + d, nom: 'Les Clefs de chez moi', type: 'portail', dep: d, pages: () => `https://www.lesclefsdechezmoi.fr/achat-immobilier/${DEP[d].s}/`, re: new RegExp(`/achat-immobilier/${DEP[d].s}/[^/]+/maisons/maison-[^/]+-\\d+\\.html$`), maxPages: 1, communes: new RegExp(`/achat-immobilier/${DEP[d].s}/[^/]+/maisons/$`), commune: /\/achat-immobilier\/[^/]+\/([^/]+)\/maisons\// });
  }
  // Petites agences de terrain, lues sur leur propre site.
  const local = (d, ...S) => { if (deps.includes(d)) L.push(...S.map(s => ({ ...s, dep: d }))); }, cello = (id, nom, site, page, ville) => ({ ...seo(id, nom, `${site}/fr/${page}`, /\/fr\/propriete\/vente\+(?:maison|ferme|propriete|villa|batiment)/), commune: /vente\+[^+]+\+([^+]+)\+/, ville, maxPages: 40 });
  local('03', lbi('landrieve', 'Cabinet Landrieve', 'https://www.cabinet-landrieve.com', 'Montluçon'), { ...seo('jfg', 'JFG Immobilier', 'https://www.jfg-immobilier.fr/a-vendre/maisons-villas/1', /\/\d+-[^/]+\.html$/), ville: 'Montluçon', maxPages: 1 });
  local('63', { ...seo('auvergneimmo', 'Auvergne Immo', 'https://www.auvergne.immo/a-vendre/1', /\/\d+-auv-[^/]+\.html$/), ville: 'Pionsat', maxPages: 1 }, lbi('dordogne', 'Agence Haute Dordogne', 'https://www.agencehautedordogne.fr', 'La Bourboule'), lbi('vosagents', 'Vos agents', 'https://www.vosagents.fr', 'Clermont-Ferrand'), lbi('cebeillac', 'Cebeillac Immobilier', 'https://www.auvergneimmobilier.com', 'Clermont-Ferrand'), lbi('lalle', 'Lalle Immobilier', 'https://www.lalleimmobilier.fr', 'Riom'), { ...seo('au16immo', 'AU16IMMO', 'https://www.au16immo.fr/maison-a-vendre-Thiers.htm', /maison[^/]*-fr_VM\d+\.htm/), ville: 'Thiers', maxPages: 1, titreListe: true });
  local('23', { ...seo('creusoise', 'Agence Creusoise', 'https://www.agencecreusoise.com/ventes/', /\/description\/\d+$/), ville: 'Aubusson', maxPages: 1 }, lbi('iza', 'IZA-IMO', 'https://www.iza-imo.fr', 'Guéret'), cello('marcon', 'Marcon Immobilier', 'https://marcon-immobilier.com', 'tous-nos-biens', 'Aubusson'));
  local('19', { ...lbi('blayez', 'Blayez Immobilier', 'https://www.blayez-immobilier.fr', 'Tulle, Ussel, Meymac'), maxPages: 40 }, { ...lbi('immo19', 'Immo19', 'https://www.immodu19.fr', 'Égletons, Ussel, Seilhac'), maxPages: 20 }, lbi('itineraires', 'Itinéraires Immobilier', 'https://www.itineraires-immobilier.fr', 'Brive-la-Gaillarde'));
  local('87', lbi('reactive', 'Réactive Immo', 'https://www.reactive-immo.fr', 'Le Dorat'), { ...seo('manon', 'Les Clefs de Manon', 'https://www.lesclefsdemanon.com/achat', /\/bien\/\d+-/), prixListe: false, ville: 'Bessines-sur-Gartempe', maxPages: 1 }, cello('aln', 'ALN Immobilier', 'https://alnimmobilier.fr', 'ventes', 'Saint-Yrieix-la-Perche'));
  local('23', { ...lbi('cendrillon', 'Cendrillon Immobilier', 'https://www.cendrillonimmobilier.com', 'Bourganeuf'), maxPages: 20 }, lbi('naudon', 'Agence Naudon', 'https://www.naudon-immobilier.fr', 'La Souterraine'));
  local('03', { ...lbi('fch', 'FCH Immobilier', 'https://www.fchimmobilier.com', 'Bellerive-sur-Allier'), pages: n => `https://www.fchimmobilier.com/vente/maisons/${n}`, re: /\/vente\/03-allier\/[^/]+\/1-maison\/(?:t\d+\/)?\d+-/, commune: /\/vente\/03-allier\/\d+-([^/]+)\// });
  // La liste de cette agence associe parfois un prix à la mauvaise maison : seul le prix de la fiche compte.
  local('63', { id: 'faure', nom: "L'Agence Christophe Faure", type: 'agence', ville: 'Thiers', pages: n => `https://www.lagence-christophe-faure.com/vente/${n}`, re: /\/vente\/\d+-[^/]+\/(?:maison|villa|propriete|ferme|longere)\/\d+-/, commune: /\/vente\/\d+-([^/]+)\//, prixListe: false, maxPages: 12 });
  for (const d of ['03', '63', '23', '19']) local(d, { id: 'expertimo-' + d, nom: 'Expertimo', type: 'réseau', pages: n => `https://www.expertimo.com/achat-immobilier/${DEP[d].s}${n > 1 ? '/page/' + n : ''}`, re: /\/achat-immobilier\/annonce\/\d+-(?:maison|villa|propriete|ferme|longere)/, commune: /-pieces?-(.+)$/, prixListe: false, maxPages: 8 });
  local('19', { ...seo('laforet-brive', 'Laforêt Brive', 'https://www.laforet.com/agence-immobiliere/brive/acheter', /\/acheter\/[^/]+\/maison-/), ville: 'Brive-la-Gaillarde', maxPages: 8 });
  return L;
}
