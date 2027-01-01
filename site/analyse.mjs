// Cerveau commun : utilisé par le robot (Node) ET par le site (navigateur).
// Règle de conduite : ce que l'annonce ne dit pas reste « à vérifier », jamais inventé.
import { decider } from './chiffres.js?v=120';
import { honorairesDe, questionFrais } from './frais.js?v=120';
export const sansAccent = (t = '') => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/œ/g, 'oe').replace(/[’‘`´]/g, "'").replace(/[\u00a0\u202f\u2009]/g, ' ');
// Texte prêt pour les règles : accents retirés, « m2 » et milliers unifiés.
export const norme = (t = '') => sansAccent(t).replace(/m\s?(?:2|²)(?![\d])/g, 'm²').replace(/metres? carres?/g, 'm²')
  .replace(/(\d)[ .](?=\d{3}(?!\d))/g, '$1').replace(/(\d)[.,]\d{1,2}(?= ?m²)/g, '$1').replace(/\b(l|d|qu|n|s|j|c|m|jusqu|lorsqu|puisqu)\?(?=[a-z])/g, "$1'").replace(/[ \t]+/g, ' ');
const MOTS = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10 };
const nb = s => MOTS[s] ?? parseInt(s, 10);
const tous = (t, re) => [...t.matchAll(new RegExp(re, 'g'))];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const arrondi = (x, p = 1000) => Math.round(x / p) * p;

// Phrase autour d'un mot trouvé : sert de preuve affichée à la famille.
function extrait(t, m, avant = 45, apres = 75) {
  if (!m) return '';
  let a = Math.max(0, m.index - avant), b = Math.min(t.length, m.index + m[0].length + apres);
  while (a > 0 && /\S/.test(t[a - 1])) a--; while (b < t.length && /\S/.test(t[b])) b++;
  return (a > 0 ? '…' : '') + t.slice(a, b).replace(/\s+/g, ' ').trim() + (b < t.length ? '…' : '');
}
// Première occurrence non précédée d'une négation.
function trouve(t, re, sauf) {
  for (const m of tous(t, re)) {
    const av = t.slice(Math.max(0, m.index - 28), m.index);
    if (/(sans|aucune?s?|pas de|pas d'|ni|non|absence de|loin (?:de|des|du)(?: la| l')?|hors)[\s-]+(?:toute?s? |la |les |l'|de )*$/.test(av)) continue;
    if (sauf && sauf.test(av + m[0] + t.slice(m.index + m[0].length, m.index + m[0].length + 30))) continue;
    return m;
  }
  return null;
}

export function extraireFaits(titre = '', texte = '') {
  const t = norme(titre + ' . ' + texte), f = {};
  const terrains = [];
  for (const m of tous(t, /(?:terrain|parcelle|jardin|parc|cadastrale?)[^.;\d]{0,45}(\d{3,6}) ?m²/)) terrains.push(+m[1]);
  for (const m of tous(t, /(\d{3,6}) ?m² ?(?:environ |env\.? )?(?:de |d')?(?:beau |grand |joli )?(?:terrain|jardin|parc|parcelle|verdure)/)) terrains.push(+m[1]);
  for (const m of tous(t, /(\d{1,3}(?:[.,]\d{1,4})?) ?(?:hectares?|ha)\b(?! de (?:foret|bois|lac|plan))/)) { const h = parseFloat(m[1].replace(',', '.')); if (h > 0 && h <= 80 && /terrain|parcelle|parc|pre|prairie|sur|jardin|propriete|bois/.test(t.slice(Math.max(0, m.index - 60), m.index + 45))) terrains.push(Math.round(h * 10000)); }
  // Une parcelle vendue à part ne compte pas dans le terrain de la maison.
  const enSus = m => { const d = t.lastIndexOf('. ', m) + 1, e = t.indexOf('. ', m), ph = t.slice(d, e < 0 ? m + 200 : e); return /en sus|en supplement|en option|(?:disponible|proposee?) a (?:l'acquisition|la vente|l'achat)|possibilite d'(?:acquerir|acheter|acquisition)|(?:peut|peuvent) etre (?:acquise?s?|achetee?s?)|non compris/.test(ph) ? ph : ''; };
  const surEnSus = new Set(); for (const n of new Set(terrains)) { const lieux = [...t.matchAll(new RegExp('\\b' + n + ' ?m²', 'g'))].map(m => m.index); if (lieux.length && lieux.every(i => { const p = enSus(i); return p && !/maison[^.]{0,40}(?:sur|avec) [^.]{0,40}$/.test(p.slice(0, Math.max(0, p.indexOf(String(n))))); })) surEnSus.add(n); }
  const vrais = terrains.filter(n => !surEnSus.has(n)); if (vrais.length) f.terrain = Math.max(...vrais); if (surEnSus.size) f.enSus = [...surEnSus];
  const s = t.match(/surface habitable[^\d]{0,20}(\d{2,4}) ?m²/) || t.match(/(\d{2,4}) ?m² ?(?:environ )?(?:hab|de surface hab)/) || t.match(/(?:maison|ferme|longere|fermette|propriete|pavillon|corps de ferme|bourbonnaise)[^.\d]{0,45}(?:\d{1,2} pieces?[^.\d]{0,12})?(\d{2,3}) ?m²/);
  if (s && +s[1] >= 20 && +s[1] <= 1500) f.surface = +s[1];
  // Surface « au sol », « totale » ou « dépendances comprises » : ce n'est pas la surface habitable.
  const hab = t.match(/partie (?:habitation|habitable)[^.;\d]{0,20}(\d{2,3}) ?m²/), brut = t.match(/(\d{2,4}) ?m² (?:environ )?(?:au sol|au total)|surface totale[^.;\d]{0,20}(\d{2,4}) ?m²|(\d{2,4}) ?m²[^.;]{0,25}dependances? comprises?/);
  if (hab) f.surface = +hab[1]; else if (brut && (!f.surface || f.surface === +(brut[1] || brut[2] || brut[3])) && !/surface habitable|m² hab/.test(t) && !/(?:grange|dependance|hangar|atelier|garage|batiment|cave)[^.;]{0,40}$/.test(t.slice(Math.max(0, brut.index - 45), brut.index))) f.brute = +(brut[1] || brut[2] || brut[3]);
  const ch = tous(t, /\b(\d{1,2}|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix) (?:tres |autres? |vastes? |grandes? |belles? |petites? |spacieuses? |jolies? )*chambres?\b/).filter(m => !/(?:possib|creer|creation|potentiel|jusqu'a|amenager|envisag|realiser|faire|accueillir|supplementaires?)[^.;]{0,28}$/.test(t.slice(Math.max(0, m.index - 45), m.index)) && !/^[^.;,]{0,12}(?:possibles?|a creer|potentielles?|supplementaires? (?:possibles?|a))/.test(t.slice(m.index + m[0].length, m.index + m[0].length + 30))).map(m => nb(m[1])).filter(n => n > 0 && n < 20);
  // Chambres réparties par niveau : on additionne, sauf si l'annonce donne un total.
  const niv = {}, bouts = t.split(/((?:au |en )?(?:rez[- ]de[- ]chaussee|\brdc\b)|(?:premier|1 ?er|second|2 ?(?:e|eme|nd)|deuxieme) etages?|\betages?\b)/);
  for (let i = 1; i < bouts.length; i += 2) { const c = /rez|rdc/.test(bouts[i]) ? 0 : /second|2|deux/.test(bouts[i]) ? 2 : 1, m = bouts[i + 1].slice(0, 400).match(/(?:\b(\d{1,2}|une|deux|trois|quatre|cinq|six) (?:tres |autres? |vastes? |grandes? |belles? |petites? |spacieuses? |jolies? )*)?\bchambres?\b/); if (m && !/^ *(?:a l'|a l’|au|en)? *$/.test(bouts[i + 1].slice(m.index + m[0].length))) { const n = m[1] ? nb(m[1]) : /chambre$/.test(m[0]) ? 1 : 0; if (n > 0 && n < 8) niv[c] = Math.max(niv[c] || 0, n); } }
  const somme = Object.values(niv).reduce((x, y) => x + y, 0);
  const parNiv = somme && Object.keys(niv).length > 1; if (parNiv) f.parNiveau = true;
  if (ch.length || somme) f.chambres = Math.max(0, ...ch, Object.keys(niv).length > 1 && !/chambres? (?:au total|en tout)|\b(?:soit|total de|comprenant|dispose de|offrant) (?:\d|deux|trois|quatre|cinq|six) (?:belles? |grandes? )?chambres/.test(t) ? somme : 0) || undefined;
  const pi = t.match(/\b(\d{1,2}) pieces?\b/); if (pi) f.pieces = +pi[1];
  const d = t.match(/(?:dpe|classe energ\w*|etiquette energ\w*|consommation energ\w*)[^a-z\d]{0,6}(?:classe )?\(?([a-g])\b(?!')/); if (d) f.dpe = d[1].toUpperCase();
  // Combles ou grenier : « oui » seulement si l'annonce les dit aménageables, sinon « voir ». Combles perdus ou déjà aménagés : rien.
  if (/batiments de france|\babf\b|(?:perimetre|abords?|secteur|proximite|zone)[^.]{0,30}monuments? historiques?|site (?:classe|inscrit)\b|secteur sauvegarde/.test(t)) f.abf = 1;
  // Idées de la famille : sans vis-à-vis, sans mur commun. Seulement si c'est écrit, jamais déduit d'un silence.
  if (/(?:sans|aucun|pas de|ni|absence de|0) (?:aucun )?(?:vis[- ]a[- ]vis|voisins? (?:direct|immediat|proche|vis))|sans (?:aucun )?voisins?\b|(?:sans|aucun) voisinage/.test(t) && !/(?:sans|pas de|aucun) vis[- ]a[- ]vis[^.;,]{0,12}(?:sur la terrasse|en facade seulement)/.test(t)) f.visavis = 1;
  if (/non[- ]mitoyen|sans (?:aucune? )?mitoyen|pas de mitoyen|aucune mitoyen|pas mitoyen|(?:maison|habitation|pavillon|longere|fermette|propriete|villa)s? (?:[a-z]+ ){0,2}(?:independante?|individuelle?|isolee?)\b(?! de)|independante? sur (?:ses )?(?:4|quatre) (?:faces|cotes)|4 faces/.test(t)) f.seule = 1;
  const cb = /(?:combles?|greniers?|sous[- ]pentes?)(?! (?:perdus?|non amenageables?|deja|amenagee?s?\b))/.source; if (new RegExp(`(?:${cb})(?![^.,;]{0,30}(?:non|pas) amenageable)[^.;]{0,45}(?:amenageables?|a amenager|exploitables?|transformables?|convertibles?|habitables? apres)|(?:amenager|amenagement|amenageables?|exploiter|exploitables?|convertir)[^.;]{0,25}(?:${cb})`).test(t)) f.combles = 'oui'; else if (new RegExp(cb).test(t.replace(/combles? (?:perdus?|compris|amenagee?s?)|(?:isolation|isole)[^.]{0,25}combles?/g, ''))) f.combles = 'voir';
  const p = [...t.matchAll(/(?<!\d)(\d{4,7}) ?(?:€|euros?|eur\b)/g)].map(m => +m[1]).find(x => x >= 8000); if (p) f.prix = p;
  return f;
}

// Terrain, étang ou parcelle vendus sans maison : les portails les rangent souvent dans « maison ». Au moindre signe d'une maison, on garde.
export function terrainSeul(titre, texte, f = {}) {
  const auto = /(?:vente|achat) maison(?:\/villa)?|maison (?:a vendre|a la vente|individuelle|medicale)|(?:construire|batir|projet de|future?)[^.]{0,30}maisons?/g, ti = norme(titre || '').replace(auto, ''), t = norme(texte || '').replace(auto, '');
  if (f.chambres || f.surface && f.surface !== f.terrain) return false;
  const vide = t.length < 60 || /decouvrez les frais a prevoir|les informations recueillies (?:sur|dans) ce formulaire|description non communiquee/.test(t.slice(0, 120));
  const sol = /\bterrains?\b|\bparcelles?\b|\betangs?\b|a batir|constructible|m² (?:dans|sur) |reseaux en facade|tous reseaux/, bati = /chambre|cuisine|sejour|salon\b|salle d|\bhabitable|cheminee|\betages?\b|rez.de.ch|\bwc\b|grenier|combles|\bcave\b|toiture|grange|longere|fermette|\bferme\b|pavillon|\bmoulin|corps de|chalet|\bbatisse|\bbatiments?\b|\bdependances?\b|immeuble|\bvilla\b/;
  if (/\b(?:maison|longere|ferme|fermette|pavillon|villa|moulin|grange|propriete|chalet|chateau)\b/.test(ti)) return false;
  if (vide) return /\bterrains?\b|\betangs?\b|pecheur|a batir|parcelle/.test(ti);
  return !bati.test(t) && (sol.test(ti) || sol.test(t)) && !/\b(?:cette|belle|jolie|charmante|petite|grande|ancienne|une) maison\b/.test(t);
}

// Retrouve la phrase d'origine, avec ses accents, à partir de la phrase simplifiée.
export function citation(preuve, original) {
  const mots = preuve.match(/[a-z]{3,}/g) || []; if (mots.length < 4) return preuve;
  const o = original.normalize('NFC').replace(/œ/g, 'oe').replace(/\s+/g, ' '), t = sansAccent(o); if (t.length !== o.length) return preuve;
  const m = t.match(new RegExp(mots.slice(0, 3).join('[^a-z]{1,8}(?:[a-z]{1,2}[^a-z]{1,6}){0,4}'))), f = mots.slice(-2).join('[^a-z]{1,8}(?:[a-z]{1,2}[^a-z]{1,6}){0,4}'); if (!m) return preuve;
  const r = t.slice(m.index, m.index + preuve.length + 60), e = [...r.matchAll(new RegExp(f, 'g'))].at(-1); if (!e) return preuve;
  return '…' + o.slice(m.index, m.index + e.index + e[0].length).trim() + '…';
}
const OUI = 'oui', PART = 'partiel', NON = 'non', INC = 'inconnu';
const crit = (id, nom, poids, val, etat, detail, preuve = '', question = '') => ({ id, nom, poids, val, etat, detail, preuve, question });

// ---- Travaux : ordre de grandeur (€/m²) d'après les guides de prix 2026 ; jamais un devis ----
const ETATS = {
  ruine: ['Gros œuvre à reprendre', 1500, 2500],
  total: ['À rénover entièrement', 800, 1500],
  partiel: ['Rénovation partielle à prévoir', 300, 750],
  rafraichir: ['Rafraîchissement', 150, 300],
  bon: ['Habitable / déjà rénovée', 0, 100],
  inconnu: ['Non précisés dans l\'annonce', 0, 0]
};
export function estimerTravaux(t, a) {
  const R = {
    ruine: /\bruines?\b|a reconstruire|effondree?|toiture ecroulee/,
    total: /a renover (?:entierement|totalement|completement|integralement|en totalite)|(?:entierement|totalement|completement|integralement) a (?:renover|restaurer|rehabiliter)|(?:renovation|rehabilitation|restauration) (?:complete|totale|integrale)|gros(?:se)?s? (?:travaux|oeuvre a|renovation)|tout (?:est )?a refaire|travaux (?:importants|consequents|d'envergure)|a restaurer|(?:non|pas) habitable|inhabitable|travaux[^.]{0,40}(?:consequents|importants)|tout est a (?:remettre|reprendre|revoir)|(?:etat de|stade|en) gros oeuvre|gros oeuvre (?:deja )?(?:realise|effectue|fait)|hors d'eau|(?:projet|travaux|programme) de renovation (?:complet|total|global)|plateaux? a amenager|(?:deux|trois|2|3) plateaux|(?:aucun|pas d'|sans) equipements? sanitaires?|importants travaux(?! (?:ont|deja|realises|effectues))|transform(?:er|ee|ation) en habitation/,
    bon: /habitable (?:de suite|immediatement|tout de suite|en l'etat|sans travaux)|(?:entierement|totalement|recemment|completement|soigneusement|deja) (?:renovee?s?|restauree?s?)|(?<!(?:oeuvre|toiture|charpente|couverture|murs?|huisseries|facades?)(?: d[eu] (?:la |l')?\w{3,12})? (?:est |sont )?(?:en )?(?:tres )?)(?:tres |en )bon etat|parfait etat|excellent etat|aucuns? travaux|sans travaux|pas de travaux|bien entretenue?|maison renovee/,
    rafraichir: /rafraichi|remet?tre au gout|mise? au gout|quelques travaux|petits travaux|quelques finitions|travaux de (?:finition|decoration|confort|embellissement)|a personnaliser/,
    partiel: /a renover|a moderniser|a rehabiliter|travaux a prevoir|prevoir (?:des |quelques )?travaux|a finir|a terminer|(?:terminer|finir|poursuivre|achever)[^.]{0,20}renovation|travaux de renovation|projet de renovation|avec travaux|(?:necessite|necessitant|prevoir) une (?:renovation|remise)|remis(?:e)? (?:en etat|aux normes)|en cours de renovation|en partie renovee?|renovation (?:partielle|a prevoir|a finir)|partiellement renovee?|a remettre/
  };
  const m = {}; for (const k in R) m[k] = trouve(t, R[k]);
  // Si seule la dépendance est à rénover, la maison ne l'est pas forcément.
  const surDep = x => x && !/\b(?:maison|longere|fermette|ferme|habitation|ensemble|propriete)\b[^.]{0,45}$/.test(t.slice(Math.max(0, x.index - 70), x.index)) && /(grange|dependances?|combles?|grenier|etable|batiments?|hangar|annexes?)[^.]{0,40}$/.test(t.slice(Math.max(0, x.index - 60), x.index));
  if (surDep(m.bon) && !/maison renovee|habitable/.test(m.bon[0])) m.bon = null;
  const fort = trouve(t, /\ba (?:renover|rehabiliter|moderniser)\b/);
  let n = 'inconnu';
  if (m.ruine && !surDep(m.ruine)) n = 'ruine'; else if (m.total && !surDep(m.total)) n = 'total';
  else if (m.bon && m.partiel && !surDep(m.partiel)) n = 'partiel'; else if (m.bon && !m.rafraichir) n = 'bon';
  else if (m.rafraichir && !(fort && !surDep(fort))) n = 'rafraichir'; else if (m.partiel && !surDep(m.partiel)) n = 'partiel';
  // Grange ou bâtiment nu : aucune pièce de vie décrite, tout est à créer.
  const corps = t.slice(Math.max(0, t.indexOf(' . ')) ), piece = /cuisine|salle d'eau|salles? de bains?|sejour|salon|\bwc\b|piece de vie|chambres?\b|studio|appartement|habitable (?:de suite|immediatement|en l'etat|tout de suite)/;
  const sansProjet = corps.replace(/(?:en|faire|creer|creation d'|devenir|future?|usage d') ?(?:une |la |votre |d')?(?:\w+ )?(?:maisons?|habitations?|residences?|logements?)(?: d'habitation)?/g, '');
  const nue = /\b(?:granges?|etables?|hangar)\b/.test(corps) && !piece.test(corps) && (!/\bmaison|fermette|longere|corps de ferme|habitation|batisse/.test(sansProjet) || /^[^]{0,260}\b(?:cette|voici une?|belle|superbe|jolie|ancienne)(?: \w+)? granges?\b/.test(corps) && !/\bmaison|fermette|longere|corps de ferme/.test(sansProjet));
  if (nue || (m.total && /^(?:etat de|stade|en) gros oeuvre/.test(m.total[0]))) n = n === 'ruine' ? n : 'total';
  const [nom0, bas, haut] = ETATS[n], nom = nue ? 'Bâtiment nu : tout est à créer' : nom0, s = a.surface, flou = n === 'inconnu' || !s && n !== 'bon';
  // Sans information dans l'annonce, aucun montant inventé : seuls les postes cités sont comptés.
  let b = flou ? 0 : (s || 0) * bas, h = flou ? 0 : (s || 0) * haut; const postes = [];
  const aj = (l, x, y, inclus) => { postes.push({ nom: l, bas: x, haut: y, inclus }); if (!inclus) { b += x; h += y; } };
  const lourd = n === 'ruine' || n === 'total', moyen = lourd || n === 'partiel';
  if (/assainissement[^.]{0,60}(?:non conforme|a refaire|a prevoir|a creer|a mettre|aux normes a)|(?:pas d'|sans |absence d')assainissement|assainissement ?: ?sans|fosse[^.]{0,40}(?:non conforme|a refaire|a revoir|a prevoir)/.test(t)) aj('Assainissement à créer ou refaire', 7000, 13000, false);
  if (/toiture[^.]{0,30}(?:a refaire|a revoir|a prevoir|a reprendre|en mauvais)|refaire la toiture|toiture vetuste/.test(t)) aj('Toiture à reprendre', 10000, 25000, lourd);
  if (/electricite[^.]{0,25}(?:a refaire|a revoir|a reprendre|aux normes a|vetuste)/.test(t)) aj('Électricité à refaire', 6000, 14000, moyen);
  if (/simple vitrage/.test(t)) aj('Fenêtres en simple vitrage', 5000, 12000, moyen);
  if (/fioul|fuel|mazout/.test(t)) aj('Chauffage au fioul à remplacer un jour', 8000, 18000, true);
  if (/(?:pas de|sans|aucun) (?:systeme de |mode de |moyen de )?chauffage|chauffage a (?:prevoir|refaire|installer|creer)/.test(t)) aj('Chauffage à installer', 8000, 18000, lourd);
  if ((a.dpe === 'F' || a.dpe === 'G') && n === 'bon') aj('Isolation (DPE ' + a.dpe + ')', 8000, 25000, false);
  const preuve = m[n] ? extrait(t, m[n]) : '', rien = flou && !h;
  return { niveau: n, nue, nom, bas: rien ? null : arrondi(b), haut: rien ? null : arrondi(h), estime: rien ? null : arrondi(b + (h - b) * .35), partiel: flou && !rien, postes, preuve, habitable: n === 'bon' || n === 'rafraichir' || !!trouve(t, /habitable (?:de suite|immediatement|en l'etat|tout de suite)|partie (?:habitable|renovee)|habitable pendant/) };
}

const pluriel = n => n + (n > 1 ? ' chambres' : ' chambre');
export function analyser(a, cfg, ctx = {}) {
  const C = cfg.criteres, t = norme((a.titre || '') + ' . ' + (a.texte || ''));
  // Surface et chambres : relevées partout dans l'annonce, avec leur phrase. En cas de désaccord, la valeur prudente compte et les deux sont montrées.
  const fiches = a.annonces || [{ site: 'annonce', texte: a.texte || '', rel: { surface: a.surface ? [{ v: a.surface, ou: 'fiche' }] : [], chambres: a.chambres ? [{ v: a.chambres, ou: 'fiche' }] : [] } }], CH = { surface: decider('surface', fiches), chambres: decider('chambres', fiches) };
  const tout0 = fiches.map(x => x.texte).join(' . '); for (const c of Object.values(CH)) for (const p of c?.preuves || []) if (p.ou === 'texte' && p.ph) p.ph = p.ph.split(' … ').map(x => citation(x, tout0).replace(/^…|…$/g, '')).join(' … ');
  const f = extraireFaits(a.titre, a.texte), S = CH.surface, K = CH.chambres, faits = {
    prix: a.prix ?? f.prix ?? null, surface: S?.v ?? S?.brute ?? null, terrain: (a.src && f.terrain && a.terrain && !new RegExp('\\b' + a.terrain + '\\b').test(t) ? f.terrain : Math.max(f.enSus?.includes(a.terrain) ? 0 : a.terrain || 0, f.terrain || 0)) || null, combles: f.combles || null, ...(f.visavis ? { visavis: 1 } : {}), ...(f.abf ? { abf: 1 } : {}), ...(f.seule ? { seule: 1 } : {}), ...(S?.etat === 'brute' || f.brute && f.brute === S?.v && S.etat !== 'confirme' ? { brute: true } : {}), ...(S?.haut ? { surfaceHaut: S.haut } : {}), ...(S?.principale ? { principale: S.principale } : {}), ...(K?.haut ? { chambresHaut: K.haut } : {}), ...(K?.possibles ? { chambresPlus: K.possibles } : {}), sur: { ...(S ? { surface: S.etat } : {}), ...(K ? { chambres: K.etat } : {}) },
    chambres: K?.v || null, pieces: a.pieces || f.pieces || null, dpe: a.officiel?.classe || classeDpe(a.kwh, a.ges) || a.dpe || f.dpe || null
  };
  const red = [], cr = [], aDuTexte = (a.texte || '').length > 120;
  const tv = estimerTravaux(t, faits), prix = faits.prix, notaire = prix ? arrondi(prix * .085, 100) : null, frais = prix ? a.frais || honorairesDe(a.texte, prix) : null, enPlus = frais?.etat === 'ensus' ? frais.montant || 0 : 0, paye = prix + enPlus, E = n => n.toLocaleString('fr-FR') + ' €';

  // 1. Budget : le prix est un fait, les travaux sont une estimation. Rouge seulement si l'annonce elle-même parle de très gros travaux.
  if (prix) {
    const cap = prix <= C.petitPrix ? C.travauxMaxSiPetitPrix : C.travauxMax, reste = Math.max(0, Math.min(cap, C.budgetTotalMax - paye)), lourd = tv.niveau === 'total' || tv.niveau === 'ruine', R = `Il reste ${E(reste)} pour des travaux dans votre budget.`, est = tv.bas != null ? `Notre estimation : ${E(tv.bas)} à ${E(tv.haut)}, à confirmer par des devis.` : '';
    let v, et, d;
    if (paye > C.prixMax) { v = 0; et = NON; d = `${E(paye)}${enPlus ? ' frais d\'agence compris' : ''} : au-dessus du maximum de la famille.`; red.push('Prix supérieur à 150 000 €'); }
    else if (tv.niveau === 'bon' && !tv.haut || tv.niveau === 'bon' && tv.bas <= reste) { v = 1; et = OUI; d = `${E(prix)}, et l'annonce la dit habitable ou déjà rénovée.`; }
    else if (tv.niveau === 'inconnu' || tv.bas == null) { v = reste >= 40000 ? .85 : .6; et = reste >= 40000 && (tv.bas || 0) <= reste ? OUI : PART; d = `${E(prix)}. ${R} L'annonce ne ${tv.niveau === 'inconnu' ? 'dit pas s\'il y en a' : 'permet pas de les estimer'}.${tv.partiel ? ` Postes cités : ${E(tv.bas)} à ${E(tv.haut)}.` : ''}`; }
    else if (tv.estime <= reste) { v = .95; et = OUI; d = `${E(prix)}. ${R} ${est}`; }
    else if (tv.bas <= reste || !lourd) { v = tv.bas <= reste ? .6 : .4; et = PART; d = `${E(prix)}. ${R} ${est}`; }
    else { v = .15; et = NON; d = `${E(prix)}, avec de très gros travaux annoncés. ${R} ${est}`; if (tv.bas > cap * 1.35 && prix + tv.bas > C.budgetTotalMax) red.push('Trop de travaux par rapport au budget'); }
    if (enPlus && paye <= C.prixMax) d += ` Frais d'agence à ajouter : ${E(enPlus)}, soit ${E(paye)}.`; else if (frais.etat === 'ensus' && !enPlus) d += ' Frais d\'agence à ajouter, montant non indiqué.';
    cr.push(crit('budget', 'Budget achat + travaux', 13, v, et, d, tv.preuve, tv.niveau === 'inconnu' ? 'Quels travaux sont à prévoir (toiture, électricité, chauffage, assainissement) ? Y a-t-il des devis ?' : 'Avez-vous des devis pour les travaux annoncés ?'));
  } else cr.push(crit('budget', 'Budget achat + travaux', 13, .4, INC, 'Prix non affiché.', '', 'Quel est le prix, honoraires compris ?'));

  // 2. Terrain
  // Le site et le texte ne donnent pas le même terrain : on compte le plus petit et on montre les deux.
  if (a.terrains?.length && faits.terrain) { const lo = Math.min(faits.terrain, ...a.terrains), hi = Math.max(faits.terrain, ...a.terrains); if (lo >= 30 && hi > lo * 1.1) { faits.terrain = lo; if (!/possibilites? d.(?:acquerir|acheter|acquisition)/.test(t)) faits.terrainHaut = hi; } }
  const te = faits.terrain, teH = faits.terrainHaut || te, N = n => n.toLocaleString('fr-FR');
  if (te) { const v = te >= C.terrainMin * .9 ? 1 : te >= 1100 ? .6 : te >= C.terrainElimine ? .25 : 0; if (teH < C.terrainElimine) red.push(`Terrain trop petit (${te.toLocaleString('fr-FR')} m²)`);
    cr.push(crit('terrain', 'Grand terrain', 14, v, v === 1 ? OUI : v >= .5 || teH > te ? PART : NON, `${teH > te ? `Deux chiffres dans les annonces : ${N(te)} ou ${N(teH)}` : N(te)} m² (souhaité : environ ${C.terrainMin.toLocaleString("fr-FR")} m² ou plus).`)); }
  else cr.push(crit('terrain', 'Grand terrain', 14, .35, INC, /\b(?:terrain|jardin|parc|verger|cour)\b/.test(t) ? 'Un terrain ou un jardin est cité, sans sa surface.' : 'L\'annonce ne donne pas le terrain.', '', 'Quelle est la surface exacte du terrain, d\'un seul tenant ?'));

  // 3. Dépendance : on nomme ce que l'annonce cite. « Non » seulement si elle dit qu'il n'y en a pas.
  const envie = /ideal|possib|projet|potentiel|pour (?:un|du|des|faire|creer)|transform|creer|amenager en|envisag|type/, laMaison = /(?:renovee?|transformee?|rehabilitee?|amenagee?|convertie?) en (?:maison|habitation|logement)|^[^.]{0,20}(?:devenue|entierement renovee)/;
  const cite = (re, sauf) => { for (const m of tous(t, re)) { if (trouve(t.slice(0, m.index + m[0].length).slice(-m[0].length - 30), re, sauf) && !laMaison.test(t.slice(m.index + m[0].length, m.index + m[0].length + 45))) return m; } return null; };
  const depHab = trouve(t, /maison d'(?:amis?|hotes?)|\bgites?\b|(?:deuxieme|seconde|2eme|2nde) (?:petite )?(?:maison|habitation|logement)|(?:deux|2) (?:petites )?(?:maisons|habitations|logements)|maisonnette|petite maison (?:a |de |en |attenante|independante|annexe|d')|dependances? (?:habitables?|amenagee?s?)|(?:studio|logement|appartement|maison) (?:independante?|attenante?|annexe)(?! (?:de|et|sur) )|maison secondaire|pool ?house amenage/, new RegExp(envie.source + '|maisons? independante'));
  const GRANDS = [[/\bgranges?\b/, 'grange'], [/\bgrange[- ]etable/, 'grange-étable'], [/\betables?\b/, 'étable'], [/\becuries?\b|\bbox(?:es)? a chevaux/, 'écurie'], [/\bbergeries?\b/, 'bergerie'], [/\bporcheries?\b/, 'porcherie'], [/\bstabulations?\b/, 'stabulation'], [/corps de ferme/, 'corps de ferme'], [/\bbatiments? (?:agricoles?|annexes?|independants?|attenants?|en pierres?|a usage|de ferme|d'exploitation|de \d+)|(?:autres?|deux|trois|plusieurs|2|3) batiments?\b/, 'bâtiment'], [/\bhangars?\b/, 'hangar'], [/\bdependances?\b/, 'dépendance'], [/\bchalets?\b/, 'chalet']];
  const PETITS = [[/\bfournils?\b|\bfour a pain\b/, 'four à pain'], [/\bpigeonniers?\b/, 'pigeonnier'], [/\bremises?\b(?! (?:aux|en|a|au|des|de)\b)/, 'remise'], [/\bappentis\b/, 'appentis'], [/\bateliers?\b/, 'atelier'], [/\bpreau\b/, 'préau'], [/\bgarages?\b/, 'garage'], [/\babris?\b|\bcabanons?\b|\bpoulaillers?\b/, 'abri'], [/\bannexes?\b/, 'annexe']];
  const gr = GRANDS.map(([re, n]) => [cite(re), n]).filter(x => x[0]), pt = PETITS.map(([re, n]) => [cite(re), n]).filter(x => x[0]), noms = L => [...new Set(L.map(x => x[1]))].slice(0, 4).join(', '), depGr = gr[0]?.[0] || null, maj = x => x[0].toUpperCase() + x.slice(1);
  const abime = t.match(/(?:granges?|dependances?|etables?|batiments?)[^.,;]{0,45}(?:a reconstruire|effondre|incendie|en ruine|ecroule)/), aucune = t.match(/(?:sans|aucune|pas de|ni) (?:autre )?dependances?\b/);
  if (depHab) cr.push(crit('dependance', 'Dépendance', 16, 1, OUI, `L'annonce cite un second logement${gr.length ? ', et aussi : ' + noms(gr) : ''}.`, extrait(t, depHab), 'La dépendance a-t-elle eau, électricité et assainissement ?'));
  else if (gr.length && abime) cr.push(crit('dependance', 'Dépendance', 16, .5, PART, `${maj(noms(gr))} : en très mauvais état d'après l'annonce.`, extrait(t, abime), 'Que reste-t-il du bâtiment (murs, toiture) et est-il encore constructible ?'));
  else if (gr.length) cr.push(crit('dependance', 'Dépendance', 16, gr.every(x => /dépendance|hangar|chalet/.test(x[1])) ? .8 : .9, OUI, `L'annonce cite : ${noms([...gr, ...pt])}.`, extrait(t, depGr), 'Quelle est la surface de la dépendance, son état, et est-elle transformable en logement ?'));
  else if (pt.length) cr.push(crit('dependance', 'Dépendance', 16, pt.some(x => /four|pigeonnier|remise|appentis|atelier/.test(x[1])) ? .5 : .3, PART, `Seulement de petites annexes citées : ${noms(pt)}.`, extrait(t, pt[0][0]), 'Existe-t-il un bâtiment assez grand pour en faire un logement ?'));
  else if (aucune) cr.push(crit('dependance', 'Dépendance', 16, .05, NON, 'L\'annonce dit qu\'il n\'y en a pas.', extrait(t, aucune), ''));
  else cr.push(crit('dependance', 'Dépendance', 16, .25, INC, 'L\'annonce n\'en cite aucune. Regardez les photos et posez la question.', '', 'Y a-t-il une dépendance (grange, atelier, garage) ?'));

  // 4. Espace / 6 chambres
  const conv = trouve(t, /(?:combles?|greniers?|grange|etage|dependances?)[^.]{0,30}(?:amenageables?|a amenager|convertibles?|transformables?)|grenier|combles/);
  // Idée de la famille (29/12/2026) : 4 chambres suffisent. Au-delà, la maison garde un petit avantage.
  const ch = faits.chambres, su = faits.surface, NC = C.chambresMin;
  let ve, de, ee; const q4 = 'Combien de chambres peut-on créer, et les combles ou la grange sont-ils aménageables ?';
  if (ch >= NC) { ve = Math.min(1, .88 + .06 * (ch - NC)); ee = OUI; de = `${ch} chambres annoncées.`; if (su && su < 80) { ve = .6; ee = PART; de = `${ch} chambres annoncées, mais dans ${su} m² seulement : petites pièces.`; } }
  else if (su >= 150) { ve = su >= 180 ? .9 : .82; ee = OUI; de = `${su} m² : assez grand pour ${NC} chambres${ch ? ` (${ch} aujourd'hui)` : ''}.`; }
  else if (su >= 110 && (conv || depGr)) { ve = .75; ee = PART; de = `${su} m²${ch ? `, ${pluriel(ch)}` : ''}, avec du volume à aménager.`; }
  else if (su >= 85 && (conv || depGr)) { ve = .55; ee = PART; de = `${su} m²${ch ? `, ${pluriel(ch)}` : ''} : ${NC} chambres possibles en aménageant combles ou grange.`; }
  else if (su >= 110) { ve = .5; ee = PART; de = `${su} m²${ch ? `, ${pluriel(ch)}` : ''} : juste pour ${NC} chambres.`; }
  else if (su) { ve = conv || depGr ? .3 : .05; ee = NON; de = `${su} m² : trop petit pour ${NC} chambres sans gros aménagement.`; if (su < 60 && !depGr) red.push(`Beaucoup trop petite (${su} m²)`); }
  else if (faits.pieces >= 8) { ve = .6; ee = PART; de = `${faits.pieces} pièces annoncées, surface non indiquée.`; }
  else { ve = .35; ee = INC; de = `${ch ? `${ch} chambre${ch > 1 ? 's' : ''} annoncée${ch > 1 ? 's' : ''}, s` : 'S'}urface non indiquée dans l'annonce.`; }
  if (faits.brute && ve > .45) { ve = .45; ee = PART; de = `${su} m² au total, dépendances peut-être comprises : surface habitable à demander.`; }
  if (faits.surfaceHaut || faits.chambresHaut) de += ` À confirmer : l'annonce dit aussi ${[faits.surfaceHaut && faits.surfaceHaut + ' m²', faits.chambresHaut && faits.chambresHaut + ' chambres'].filter(Boolean).join(' et ')}.`;
  cr.push(crit('espace', `Espace pour ${NC} chambres`, 24, ve, ee, de, conv ? extrait(t, conv) : '', ee === OUI && ch >= NC ? '' : q4));

  // 5. Vivre en bas : pas besoin d'une maison de plain-pied. Il faut pouvoir vivre au rez-de-chaussée sans monter, d'ici 10 à 15 ans.
  const RB = 'Vivre au rez-de-chaussée', pp = trouve(t, /(?:maison|pavillon|longere|vie|entierement|habitation)[^.]{0,25}(?:de |en )?plain[- ]pied|de plain[- ]pied, (?:la|cette) (?:maison|longere)/, /possib/);
  let rdc = ''; for (const m of tous(t, /(?:rez[- ]de[- ]chaussee|\brdc\b|\brez\b|de plain[- ]pied)/)) rdc += ' ' + (x => /etage|sous[- ]sol/.test(x) ? '' : x)(t.slice(Math.max(0, m.index - 260), m.index).split(/[.;]/).at(-1)) + ' ' + t.slice(m.index, m.index + 420).split(/(?:a l'etage|l'etage |au (?:premier|1er)|1er etage|premier etage|etage ?:|sous[- ]sol|dependance|a l'exterieur|exterieurs?)/)[0];
  // Pas de « rez-de-chaussée » écrit, mais un étage décrit : ce qui vient avant l'étage est en bas.
  const mE = !rdc && t.match(/(?:a l'etage|au (?:premier|1er)(?: etage)?|l'etage (?:comprend|dessert|offre|se compose|dispose)|un escalier (?:mene|dessert|conduit|permet))/), implicite = !!mE && mE.index > 60; if (implicite) rdc = t.slice(Math.max(0, mE.index - 650), mE.index).split(/sous[- ]sol/).at(-1);
  const bas = { cuisine: /cuisine|kitchenette/, 'séjour': /sejour|salon|salle a manger|piece (?:de vie|principale)|living/, chambre: /chambre|suite parentale/, 'salle d\'eau': /salle d'eau|salles? de bains?|salle de douche|\bsdb\b|\bsde\b|douche/, WC: /\bwc\b|\bw\.c|toilettes?/ };
  const ici = Object.keys(bas).filter(k => bas[k].test(rdc)), manque = Object.keys(bas).filter(k => !ici.includes(k)), mR = t.match(/(?:au |en |le )?(?:rez[- ]de[- ]chaussee|\brdc\b)/) || t.match(/de plain[- ]pied/) || (implicite ? mE : null), pe = ici.length && mR ? extrait(t, mR, implicite ? 190 : 0, implicite ? 0 : 190) : '';
  const enHaut = rdc && !ici.includes('cuisine') && !ici.includes('séjour') && /garage|buanderie|chaufferie|cave|atelier/.test(rdc) && /etage[^.]{0,160}(?:cuisine|sejour|salon)/.test(t);
  const q5 = manque.length && !pp ? `Peut-on vivre au rez-de-chaussée sans monter ? Pourrait-on y créer : ${manque.join(', ')} ?` : 'Y a-t-il des marches à l\'entrée ou entre les pièces du bas ?';
  if (pp || !manque.length) cr.push(crit('rdc', RB, 5, 1, OUI, manque.length ? 'Maison de plain-pied : tout est au même niveau.' : `Cuisine, séjour, chambre, salle d'eau et WC en bas${implicite ? ', d\'après l\'ordre de la description' : ''}.`, pp && manque.length ? extrait(t, pp) : pe, q5));
  else if (enHaut) cr.push(crit('rdc', RB, 5, .2, NON, 'Les pièces de vie sont à l\'étage.', extrait(rdc, rdc.match(/garage|buanderie|chaufferie|cave|atelier/), 60, 80), q5));
  else if (ici.length) cr.push(crit('rdc', RB, 5, manque.length === 1 ? .9 : manque.length === 2 ? .8 : .65, PART, `${implicite ? 'En bas, d\'après l\'ordre de la description' : 'En bas'} : ${ici.join(', ')}. Pas cité${manque.length > 1 ? 's' : ''} : ${manque.join(', ')}. À vérifier, ou à créer d'ici 10 à 15 ans.`, pe, q5));
  else cr.push(crit('rdc', RB, 5, .6, INC, 'L\'annonce ne précise pas ce qu\'il y a au rez-de-chaussée.', '', q5));

  // 6. Calme
  const al = a.alentours, calme = trouve(t, /\bcalme\b|au bout d'un chemin|fin de chemin|sans nuisances?|tranquill|en pleine (?:nature|campagne)|impasse|havre de paix|paisible|serenite|sans (?:aucun )?bruit/), vert = trouve(t, /\bhameau\b|lieu[- ]dit|verdoyant|(?:en|a la|de) campagne|pleine nature|(?:nature|cadre|environnement) (?:preservee?|naturel|champetre|bucolique|agreable)|petit village|vue (?:degagee|imprenable|sur la campagne)/);
  const bruit = trouve(t, /axe (?:passant|routier|principal|frequente)|route (?:passante|nationale|departementale|frequentee)|bord(?:ure)? (?:de |d'une )(?:la )?(?:route|nationale|departementale)|\b(?:rn|rd) ?\d{1,4}\b|passage routier|nuisances? sonores?|voie ferree|bord de voie/, /(?:minutes?|min|mn|km|kilometres?|acces|en retrait|rapide|prox\w*|relie|depuis)\b[^.]{0,25}(?:rn|rd|route|nationale|voie)/);
  const pRoute = trouve(t, /(?:au bord|en bordure|bord|le long) (?:d'une|de la|d'un) (?:petite |jolie |paisible )?(?:route|rue)|cote (?:rue|route)|donn(?:e|ant) sur (?:la|une) (?:route|rue)|de l'autre cote de la (?:route|rue)/);
  const q6 = 'À quelle distance passe la route la plus proche, et combien de voitures y passent ?';
  if (bruit) { cr.push(crit('calme', 'Calme, loin des routes', 10, .05, NON, 'Une route ou une source de bruit est citée.', extrait(t, bruit), q6)); red.push('Route ou nuisance sonore signalée'); }
  else if (al?.route && al.route.m < 60 && !calme) cr.push(crit('calme', 'Calme, loin des routes', 10, .2, NON, `Route importante à ${al.route.m} m, mesurée sur la carte IGN depuis l'adresse du DPE.`, '', q6));
  else if (pRoute) cr.push(crit('calme', 'Calme, loin des routes', 10, calme ? .6 : .3, PART, `Une route ou une rue passe tout près d'après l'annonce${calme ? ', qui dit pourtant le lieu calme' : ''}. À écouter sur place.`, extrait(t, pRoute), q6));
  else if (calme) cr.push(crit('calme', 'Calme, loin des routes', 10, .85, OUI, 'Annoncé au calme : à confirmer sur la photo aérienne et sur place.', extrait(t, calme), q6));
  else if (al && (!al.route || al.route.m >= 250)) cr.push(crit('calme', 'Calme, loin des routes', 10, .8, OUI, `Route importante la plus proche : ${al.route ? al.route.m + ' m' : 'plus de 600 m'} (carte IGN, depuis l'adresse du DPE).`, '', q6));
  else if (vert) cr.push(crit('calme', 'Calme, loin des routes', 10, .6, PART, 'Cadre de campagne d\'après l\'annonce, mais rien sur le bruit.', extrait(t, vert), q6));
  else cr.push(crit('calme', 'Calme, loin des routes', 10, .4, INC, 'L\'annonce ne dit rien sur le bruit ou la route.', '', q6));

  // 7. Isolement
  const mit = trouve(t, /mitoyen(?:ne|nete)?s?\b|\baccolee? a une (?:autre )?maison|maisons? jumelee?s?/, /(?:mur|puits|chemin|cour|granges?|garages?|dependances?|batiments?|jardins?|parcelles?|terrains?|hangar|atelier) (?:\w+ )?mitoyen|non[- ]mitoyen|sans mitoyen|maisons (?:\w+ ){0,3}mitoyennes|acquerir la maison mitoyenne|mitoyenn?e? (?:\w+ )?(?:avec|par|a) (?:\S+ ){0,2}(?:garages?|granges?|dependances?|batiment|grange)|peu mitoyen/);
  const seul = trouve(t, /non[- ]mitoyen|sans mitoyen|sans (?:aucun )?vis[- ]a[- ]vis|sans voisin|isolee? (?:au|en|dans|a la|a l'ecart|sur|,|\.)|a l'ecart|en pleine (?:nature|campagne)|au milieu (?:des|de la|de ses|d'un)/) || t.match(/non[- ]mitoyen|sans mitoyen|sans (?:aucun )?vis[- ]a[- ]vis|sans voisin/);
  const semi = trouve(t, /\bhameau\b|lieu[- ]dit|en campagne|a la campagne|secteur campagne|maison de campagne/), indep = trouve(t, /(?:maison|pavillon|longere|fermette)[^.,]{0,25}(?:independante?|individuelle)|sortie d[ue] (?:village|bourg)/);
  const ville = trouve(t, /maison de ville|(?:au|en plein|en|plein|hyper|dans le) (?:centre|coeur)[- ](?:de |du |de la )?(?:ville)|(?:petit|cet|un|bel|ancien) immeuble\b|quartier (?:residentiel|recherche)|lotissement|centre-ville a pied/, /(?:min|mn|minutes|km|proche|pres|proximite)[^.]{0,25}(?:du|au|en|de) |relatives? a l'immeuble|copropriete|future maison de ville/), centre = trouve(t, /(?:au|en plein|en|plein|hyper|dans le) (?:centre|coeur)[- ](?:de |du |de la )?(?:bourg|village)/, /(?:min|mn|minutes|km|proche|pres|proximite)[^.]{0,25}(?:du|au|en|de) /);
  const nomC = ctx.commune ? norme(ctx.commune).replace(/[^a-z]+/g, '[ -]').replace(/^saint/, '(?:st|saint)').replace(/^sainte/, '(?:ste|sainte)') : null;
  const coeur = nomC ? trouve(t, new RegExp(`(?:au|en plein|plein) (?:coeur|centre) (?:de |d'|du bourg de |du village de )(?:la ville de )?${nomC}`)) : null;
  const bourg = trouve(t, /maison de (?:bourg|village)|(?:au|en plein) (?:coeur|centre) d'un (?:bourg|village)|(?:au|en plein) (?:coeur|centre) (?:du|de) [a-z-]+,? (?:a proximite|proche|pres) (?:immediate )?d/) || trouve(t, /proximite immediate[ ,:]{1,3}(?:des|de|du|les) (?:ecoles?|commerces|commodites|toutes)|(?:toutes )?(?:commodites|commerces|ecoles?)[^.]{0,20}a pied|proche (?:de )?toutes (?:les )?commodites/);
  const q7 = 'La maison touche-t-elle une autre maison ? À combien de mètres sont les voisins les plus proches ?';
  if (mit) { cr.push(crit('isolement', 'Isolée, sans voisin collé', 12, 0, NON, 'Mitoyenneté signalée.', extrait(t, mit), q7)); red.push('Maison mitoyenne'); }
  else if (ville || ((coeur || centre) && (ctx.population || 0) > 1200)) { cr.push(crit('isolement', 'Isolée, sans voisin collé', 12, .05, NON, 'Située en ville, en centre-bourg ou en lotissement.', extrait(t, ville || coeur || centre), q7)); red.push('En ville ou en centre-bourg'); }
  else if (bourg || coeur || centre) cr.push(crit('isolement', 'Isolée, sans voisin collé', 12, .2, NON, 'Probablement dans un bourg, avec des voisins proches.', extrait(t, bourg || coeur || centre), q7));
  else if (seul) cr.push(crit('isolement', 'Isolée, sans voisin collé', 12, .85, OUI, 'L\'annonce la dit isolée ou sans vis-à-vis.', extrait(t, seul), q7));
  else if (al?.voisin === null || al?.voisin >= 60) cr.push(crit('isolement', 'Isolée, sans voisin collé', 12, .85, OUI, `Logement voisin le plus proche : ${al.voisin == null ? 'plus de 150 m' : al.voisin + ' m'} (carte IGN, depuis l'adresse du DPE).`, '', q7));
  else if (semi) cr.push(crit('isolement', 'Isolée, sans voisin collé', 12, .7, PART, /hameau|lieu/.test(semi[0]) ? 'Dans un hameau ou un lieu-dit : quelques voisins probables.' : 'À la campagne d\'après l\'annonce, distance des voisins non précisée.', extrait(t, semi), q7));
  else if (indep) cr.push(crit('isolement', 'Isolée, sans voisin collé', 12, .5, PART, 'Maison indépendante, donc sans mur commun annoncé. Distance des voisins non précisée.', extrait(t, indep), q7));
  else if (ctx.population > 6000) cr.push(crit('isolement', 'Isolée, sans voisin collé', 12, .15, NON, `Commune de ${ctx.population.toLocaleString('fr-FR')} habitants, rien n'indique qu'elle soit isolée.`, '', q7));
  else cr.push(crit('isolement', 'Isolée, sans voisin collé', 12, te >= 5000 ? .6 : .4, INC, te >= 5000 ? 'Non précisé, mais le grand terrain est bon signe.' : 'L\'annonce ne parle pas des voisins.', '', q7));

  // 8. Trajet : au plus la durée fixée par la famille pour le foyer le plus loin, puis équilibré
  if (ctx.trajets && C.trajetMax && Math.max(...ctx.trajets) > C.trajetMax) { const m = Math.max(...ctx.trajets); red.push(`Trajet trop long (${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''} pour le plus loin)`); }
  if (ctx.trajets) { const mx = Math.max(...ctx.trajets), e = mx - Math.min(...ctx.trajets); let v = e <= 60 ? 1 : e <= 90 ? .8 : e <= 120 ? .5 : e <= 180 ? .25 : 0; if (mx > 330) v *= .5;
    cr.push(crit('trajet', 'Trajet équitable', 6, v, v >= .8 ? OUI : v >= .4 ? PART : NON, `${e < 60 ? e + ' min' : Math.floor(e / 60) + ' h ' + String(e % 60).padStart(2, '0')} d'écart entre le foyer le plus proche et le plus loin.`)); }
  else cr.push(crit('trajet', 'Trajet équitable', 6, .5, INC, 'Commune non reconnue : trajet non calculé.'));

  if (trouve(t, /\bviager\b|jouissance viagere|vente a terme (?:occupee?|libre)|droit d'usage et d'habitation|nue[- ]propriete/)) red.push('Vente en viager');
  if (trouve(t, /sous (?:compromis|offre|promesse)|(?:non|plus) disponible|deja vendue?\b|(?:maison|bien|est) vendue?\s*(?:[!*]|par notre|$)/, /etre vendu|autre/)) red.push('Déjà vendue ou sous compromis');
  if (/^\s*(?:terrain(?! (?:avec|\+|et) )|appartement|immeuble|local|garage|parking|duplex|studio|hangar)/.test(norme(a.titre || ''))) red.push('Ce n\'est pas une maison');

  if (terrainSeul(a.titre, a.texte, faits)) red.push('Terrain sans maison');

  lirePhotos(cr, red, tv, a.vuPhotos);
  for (const c of cr) if (c.preuve) c.preuve = citation(c.preuve, (a.titre || '') + ' . ' + (a.texte || ''));
  let note = Math.round(cr.reduce((s, c) => s + c.poids * c.val, 0) / cr.reduce((s, c) => s + c.poids, 0) * 100);
  // Un « non » sur un point essentiel empêche d'être une pépite ; l'espace compte le plus.
  const nonE = cr.filter(c => c.etat === NON && c.id !== 'trajet' && c.id !== 'rdc'); if (nonE.length || !faits.terrain || !faits.surface || tv.nue || cr[0].val <= .15 || cr.some(c => c.id === 'dependance' && c.etat === INC) || prix && tv.bas > Math.max(0, C.budgetTotalMax - prix)) note = Math.min(note, 79); if (tv.nue) red.push('Grange ou bâtiment nu, pas une maison'); if (ee === NON) note = Math.min(note, ve <= .1 ? 60 : 74);
  const fiab = Math.round(cr.filter(c => c.etat !== INC).reduce((s, c) => s + c.poids, 0));
  const avis = red.length ? 'ecartee' : note >= C.seuilPepite ? 'pepite' : note >= C.seuilEtudier ? 'etudier' : 'moyenne';
  return { faits, chiffres: CH, criteres: cr, redhibitoires: [...new Set(red)], note, fiabilite: fiab, avis, travaux: tv, photosDisent: direPhotos(a.vuPhotos), betes: petitesBetes(t, a, faits, ctx).map(b => b.preuve ? { ...b, preuve: citation(b.preuve, (a.titre || '') + ' . ' + (a.texte || '')) } : b), couts: prix ? { prix, frais, ...(enPlus ? { agence: enPlus } : {}), notaire, travaux: tv.estime, total: paye + notaire + (tv.estime || 0) } : null, nego: negocier(a, faits, tv, ctx), conseils: conseils(a, faits, tv, t, cr, ctx, frais) };
}

// Ce que les photos montrent et que le texte ne dit pas toujours. Elles précisent un critère, jamais l'inverse d'un fait écrit.
const surP = L => L.length > 1 ? `photos ${L.slice(0, 3).join(', ').replace(/, (\d+)$/, ' et $1')}` : `photo ${L[0]}`;
function lirePhotos(cr, red, tv, v) {
  if (!v) return; const C = id => cr.find(c => c.id === id), change = (c, val, etat, detail) => { c.val = val; c.etat = etat; c.detail = detail; };
  if (v.offre || v.vendu) red.push('Déjà vendue ou sous compromis');
  const ca = C('calme'); if (v.route && ca.etat !== NON) { const ecrit = ca.etat === OUI ? ' L\'annonce la dit pourtant au calme.' : ''; change(ca, v.marquee ? .25 : ecrit ? .5 : .35, PART, v.marquee ? `Une route avec marquage au sol passe devant la maison (${surP(v.marquee)}) : passage probable.${ecrit}` : `Une route passe juste devant la maison (${surP(v.route)}).${ecrit} Le passage est à juger sur place.`); }
  const is = C('isolement'), col = v.problemes?.['maison collee a une autre']; if (col && is.etat !== NON) change(is, .25, PART, `Elle semble toucher une autre maison (${surP(col)}) : à vérifier avant de se déplacer.`);
  const de = C('dependance'); if (v.atouts?.grange && (de.etat === INC || de.etat === PART && de.val < .6)) change(de, .6, PART, `Un grand bâtiment annexe se voit (${surP(v.atouts.grange)}), sans être décrit clairement. Est-il vendu avec la maison ?`);
}
function direPhotos(v) {
  if (!v) return null; const L = [], aj = (ton, titre, detail, photo) => L.push({ ton, titre, detail, photo });
  if (v.offre || v.vendu) aj('non', v.vendu ? 'Marquée « vendu »' : 'Marquée « sous offre »', 'C\'est écrit sur la photo.', (v.vendu || v.offre)[0]);
  if (v.ruine) aj('non', 'Une partie en ruine', 'Toit ou mur effondré visible. À faire chiffrer avant toute offre.', v.ruine[0]);
  if (v.route) aj('partiel', v.marquee ? 'Route avec marquage devant la maison' : 'Une route passe devant la maison', v.marquee ? 'Probablement passante : écouter aux heures de pointe.' : 'Peut-être très calme : à vérifier sur place.', (v.marquee || v.route)[0]);
  const P = { 'maison collee a une autre': ['non', 'Semble collée à une autre maison', 'Demander s\'il y a un mur commun.'], 'toit abime': ['non', 'Toit abîmé', 'Faire chiffrer par un couvreur avant toute offre.'], humidite: ['non', 'Traces d\'humidité', 'Demander l\'origine et faire venir un spécialiste.'], fissure: ['non', 'Fissure visible', 'Demander depuis quand, et si elle bouge.'], 'enduit abime': ['partiel', 'Façade abîmée', 'Un enduit à reprendre : à chiffrer.'], 'papier peint decolle': ['partiel', 'Papier peint décollé', 'Souvent un signe d\'humidité : regarder le mur derrière.'], 'mousse sur le toit': ['partiel', 'Mousse sur le toit', 'Un nettoyage au moins, et l\'état des tuiles à vérifier.'], 'ligne electrique': ['partiel', 'Ligne ou poteau électrique tout près', 'À regarder sur place.'], 'escalier raide': ['partiel', 'Escalier raide', 'À essayer en vrai, surtout pour plus tard.'], 'piece encombree': ['inconnu', 'Pièce encombrée', 'Les murs et le sol sont cachés : à revoir une fois vidée.'], 'jardin en friche': ['inconnu', 'Terrain à débroussailler', ''], 'volets ou fenetres vetustes': ['inconnu', 'Fenêtres ou volets anciens', ''] };
  for (const [k, x] of Object.entries(P)) if (v.problemes?.[k]) aj(...x, v.problemes[k][0]);
  if (v.chantier) aj('partiel', v.chantier.length > 2 ? 'Des pièces non terminées' : 'Pièce non terminée', 'Murs, plafond ou sol encore bruts : travaux à finir.', v.chantier[0]);
  if (v.virtuel) aj('partiel', 'Image virtuelle', 'Cette vue est un projet, pas l\'état réel.', v.virtuel[0]);
  if (v.vieillot?.length > 1) aj('inconnu', 'Décor intérieur ancien', 'Prévoir un rafraîchissement : sols, papiers, peintures.', v.vieillot[0]);
  // Une pièce absente se remarque, mais seulement si toutes les photos ont été lues et qu'il y en a assez.
  const S = v.scenes || {}, tout = v.n === v.total; if (tout && v.n >= 6 && v.pieces >= 3) { const M = [['salle d eau', 'la salle de bain'], ['cuisine', 'la cuisine'], ['chambre', 'une chambre']].filter(([k]) => !S[k]).map(x => x[1]); if (M.length) aj('inconnu', `Pas de photo de ${M.join(', ').replace(/, ([^,]*)$/, ' ni d\'$1').replace("d'la", 'de la')}`, 'À demander : on montre rarement ce qui est à refaire.', 0); }
  if (tout && v.n >= 4 && !v.pieces) aj('inconnu', 'Aucune photo de l\'intérieur', 'À demander avant de se déplacer.', 0); if (tout && v.n >= 4 && !v.dehors) aj('inconnu', 'Aucune photo de l\'extérieur', 'Souvent le signe d\'une route, d\'un voisin ou d\'une façade abîmée : à demander.', 0); if (tout && v.total < 4) aj('inconnu', `Seulement ${v.total} photo${v.total > 1 ? 's' : ''}`, 'Trop peu pour juger : en demander d\'autres.', 0);
  if (v.refait?.length > 1) aj('oui', 'Des pièces refaites', 'Visiblement rénovées récemment.', v.refait[0]);
  const N = { 'vue degagee': 'Vue dégagée', grange: 'Grange ou grand bâtiment', 'etang ou mare': 'Étang ou mare', piscine: 'Piscine', 'panneaux solaires': 'Panneaux solaires', veranda: 'Véranda', puits: 'Puits', 'four a pain': 'Four à pain', poutres: 'Poutres apparentes', cheminee: 'Cheminée', 'poele a bois': 'Poêle à bois', 'parquet ou tomettes': 'Parquet ou tomettes' }; for (const [k, n] of Object.entries(N)) if (v.atouts?.[k]) aj('oui', n, '', v.atouts[k][0]);
  return { n: v.n, L };
}

// Classe officielle à partir des deux mesures (seuils nationaux) : la plus mauvaise des deux compte.
// Même maison décrite deux fois (mentions légales mises à part) : au moins trois passages sur six se retrouvent mot pour mot.
export function memeTexte(x, y) { const n = s => sansAccent(s).replace(/’/g, "'").replace(/<[^>]+>/g, ' ').replace(/^([^]{150,}?)(?:honoraires|frais d'agence|ce bien (?:correspond|vous)|la presentation d'une piece|les? informations? sur les risques|(?:la presente|cette) annonce|mandataire independant|agent commercial)[^]*$/, '$1').replace(/[^a-z0-9]/g, ''), a = n(x), b = n(y), [c, l] = a.length < b.length ? [a, b] : [b, a]; if (c.length < 200) return false;
  return [.05, .17, .29, .41, .53, .65].filter(p => l.includes(c.substr(Math.floor(c.length * p), 32))).length >= 3; }
export function classeDpe(kwh, ges) { if (!kwh || ges == null) return null; const n = (v, s) => { const i = s.findIndex(x => v <= x); return i < 0 ? 6 : i; }; return 'ABCDEFG'[Math.max(n(kwh, [70, 110, 180, 250, 330, 420]), n(ges, [6, 11, 30, 50, 70, 100]))]; }

// Ancienneté : une annonce qui dure cache parfois un défaut, et donne toujours de la marge.
export function anciennete(jours, date, preuve) {
  if (jours == null) return null; const n = jours >= 365 ? 4 : jours >= 180 ? 3 : jours >= 90 ? 2 : jours >= 30 ? 1 : 0;
  if (/robot/.test(preuve || '') && jours < 90) return { jours, date, preuve, niveau: 1, inconnu: 1, nom: 'Date de mise en vente inconnue' }; // vue hier par nous ne veut pas dire en vente depuis hier
  return { jours, date, preuve, niveau: n, nom: ['Toute récente', 'Récente', 'Elle traîne un peu', 'Elle traîne : méfiance', 'En vente depuis plus d\'un an'][n] };
}

// Les petites bêtes : tout ce qu'un agent méfiant relèverait dans le texte.
const BETES = [
  ['nuisance', 2, 'Route ou rue au bord de la maison', /(?:au bord|en bordure|bord|le long) (?:d'une|de la|d'un) (?:petite |jolie |paisible )?(?:route|rue)|cote (?:rue|route)|donn(?:e|ant) sur (?:la|une) (?:route|rue)/, 'Même petite : regarder le passage et la vitesse, penser aux enfants.'],
  ['juridique', 2, 'Local ou ancien commerce', /bail commercial|licence (?:iv|4)|ancien(?:ne)? (?:restaurant|cafe|bar|commerce|boulangerie|epicerie|hotel)|a usage de commerce|local commercial/, 'Vérifier l\'usage exact (habitation ou commerce), les taxes et un éventuel bail en cours.'],
  ['juridique', 3, 'Locataire en place', /locataire en place|(?:vendue?|actuellement) louee?|bail en cours|loue depuis/, 'Vous ne pourrez peut-être pas l\'habiter tout de suite : demander le bail et sa date de fin.'],
  ['juridique', 2, 'Indivision ou succession', /indivision|succession|heritiers/, 'Plusieurs vendeurs doivent signer : délais possibles, mais envie de vendre.'],
  ['juridique', 2, 'Servitude ou passage', /servitude|droit de passage/, 'Lire l\'acte de propriété avant toute offre.'],
  ['terrain', 2, 'Terrain non attenant', /non attenante?|parcelles? (?:separee?|detachee?|a proximite)|de l'autre cote de la (?:route|rue)/, 'Une partie du terrain n\'est pas autour de la maison.'],
  ['terrain', 2, 'Terrain non constructible', /non constructible|zone (?:agricole|naturelle|n\b|a\b)/, 'Agrandir ou transformer la grange peut être refusé : appeler la mairie.'],
  ['terrain', 2, 'Étang ou cours d\'eau', /\betang|\bmare\b|ruisseau|riviere|en bord de/, 'Vérifier le risque d\'inondation, la sécurité des enfants et le statut légal de l\'étang.'],
  ['nuisance', 3, 'Voie ferrée proche', /voie ferree|ligne sncf|chemin de fer/, 'Écouter sur place aux heures de passage.'],
  ['nuisance', 3, 'Éoliennes, ligne électrique ou antenne', /eolienne|haute tension|antenne relais/, 'Regarder la distance exacte sur place.'],
  ['nuisance', 2, 'Exploitation agricole voisine', /(?:ferme|exploitation|elevage)[^.]{0,20}(?:voisin|en activite|a proximite)/, 'Odeurs, bruit et traitements possibles : interroger la mairie.'],
  ['bati', 3, 'Humidité, fissures ou parasites cités', /humidite|fissur|merule|termite|capricorne|vrillette|salpetre|infiltration/, 'Faire venir un spécialiste avant toute offre.'],
  ['bati', 2, 'Amiante ou fibrociment', /amiante|fibro-?ciment|everite/, 'Faire chiffrer le retrait.'],
  ['bati', 2, 'Compteurs ou réseaux à créer', /pas d'eau|sans eau|a raccorder|compteurs? a (?:poser|remettre|ouvrir)|non raccorde|raccordements? a prevoir|non viabilise/, 'Demander les devis de raccordement (eau, électricité).'],
  ['bati', 1, 'Escalier raide ou accès par l\'extérieur', /escalier exterieur|echelle|escalier (?:raide|de meunier)|accessible par l'exterieur/, 'Peu pratique au quotidien, surtout pour des personnes âgées.'],
  ['bati', 1, 'Surface à recalculer', /surface (?:au sol|totale)|surface utile|combles compris/, 'La surface annoncée mélange peut-être habitable et annexes.'],
  ['energie', 2, 'Chauffage au fioul', /fioul|fuel|mazout/, 'Âge de la chaudière, état de la cuve, coût du remplacement.'],
  ['energie', 1, 'Simple vitrage', /simple vitrage/, 'Fenêtres à prévoir.'],
  ['energie', 2, 'DPE vierge ou non réalisé', /dpe (?:vierge|non (?:requis|soumis|concerne|realise)|en cours)/, 'Souvent le signe d\'une maison sans chauffage ou non habitable.'],
  ['langage', 2, '« Idéal investisseur / bricoleur »', /ideal(?:e)? (?:pour )?(?:investisseurs?|bricoleurs?|artisans?)|amoureux de (?:la )?(?:renovation|bricolage)|bricoleurs?/, 'Traduction : beaucoup de travaux.'],
  ['langage', 1, '« Fort potentiel »', /(?:fort|beau|gros|enorme|reel|grand) potentiel|potentiel d'amenagement/, 'Traduction : tout n\'est pas fait. Chiffrer ce qui manque.'],
  ['langage', 1, '« Proche de toutes commodités »', /(?:proche|proximite)[^.]{0,25}commodites/, 'Pratique, mais souvent synonyme de voisins et de passage.'],
  ['langage', 1, '« Rare », « à saisir »', /a saisir|rare sur le secteur|opportunite (?:rare|unique)|a visiter (?:rapidement|sans tarder)/, 'Formule de vente : ne pas se presser pour autant.']
];
export function petitesBetes(t, a, f, ctx = {}) {
  const L = []; const aj = (type, grave, titre, detail, preuve = '') => L.push({ type, grave, titre, detail, preuve });
  for (const [type, g, titre, re, detail] of BETES) { const m = trouve(t, re); if (m) aj(type, g, titre, detail, extrait(t, m)); }
  if (a.photos && a.photos.length <= 2 && (ctx.sourcesPhotos ?? true)) aj('annonce', 1, `Seulement ${a.photos.length} photo${a.photos.length > 1 ? 's' : ''} récupérée${a.photos.length > 1 ? 's' : ''}`, 'Regarder l\'annonce d\'origine et demander l\'intérieur, les combles et la toiture.');
  if ((a.texte || '').length < 350) aj('annonce', 2, 'Annonce très courte', 'Peu d\'informations : tout est à demander.');
  if (f.terrain && /terrain|jardin|parc/.test(t)) { const v = [...t.matchAll(/(?:terrain|parcelle|jardin)[^.;\d]{0,30}(\d{3,6}) ?m²/g)].map(m => +m[1]); if (v.length > 1 && Math.max(...v) > 1.5 * Math.min(...v)) aj('annonce', 1, 'Plusieurs surfaces de terrain citées', `${[...new Set(v)].slice(0, 4).map(x => x.toLocaleString('fr-FR') + ' m²').join(', ')} : demander le relevé cadastral.`); }
  if (a.divers?.terrain) aj('annonce', 2, 'Terrain différent selon les sites', `${a.divers.terrain.map(x => x.toLocaleString('fr-FR') + ' m²').join(' ou ')} : à faire confirmer par l'agence.`);
  if (f.surfaceHaut) aj('annonce', f.surfaceHaut > f.surface * 1.1 ? 3 : 2, `Surface : ${f.surface} ou ${f.surfaceHaut} m² ?`, 'L\'annonce donne deux chiffres. Demandez la surface habitable mesurée, par écrit.');
  if (f.chambresHaut) aj('annonce', 2, `Chambres : ${f.chambres} ou ${f.chambresHaut} ?`, 'L\'annonce donne deux chiffres. Un bureau ou une pièce à aménager est peut-être compté.');
  if (f.principale) aj('annonce', 1, 'Plusieurs logements dans le total', `${f.surface} m² en tout, dont ${f.principale} m² pour la maison principale.`);
  if (a.prixVus?.length > 1) aj('annonce', 2, 'Prix différents selon les sites', `${a.prixVus.map(x => x.toLocaleString('fr-FR') + ' €').join(' et ')} pour la même maison : partez du plus bas.`);
  const o = a.officiel; if (o?.trouve) {
    if (f.surface && Math.abs(o.surface - f.surface) > 5) aj('annonce', 2, 'Surface différente du DPE officiel', `${f.surface} m² dans l'annonce, ${o.surface} m² au registre officiel.`);
    const mal = Object.entries(o.isolation).filter(([k, v]) => k !== 'ensemble' && v === 'insuffisante').map(([k]) => ({ murs: 'murs', fenetres: 'fenêtres', sol: 'sol', toit: 'toit' })[k]); if (mal.length) aj('energie', mal.length > 2 ? 3 : 2, 'Isolation insuffisante : ' + mal.join(', '), 'Relevé par le diagnostiqueur, registre officiel de l\'ADEME.');
    if (o.cout >= 2500) aj('energie', 2, `Environ ${o.cout.toLocaleString('fr-FR')} € d'énergie par an`, 'Estimation du DPE officiel, pour un usage standard.');
  }
  const e = a.alentours; if (e) { if (e.route && e.route.m < 100) aj('nuisance', 3, `Route ${e.route.nom || 'principale'} à ${e.route.m} m`, 'Mesuré sur la carte IGN depuis l\'adresse du DPE.'); if (e.voisin != null && e.voisin < 15) aj('nuisance', 3, `Logement voisin à ${e.voisin} m`, 'Mesuré sur la carte IGN depuis l\'adresse du DPE.'); if (e.train != null && e.train < 500) aj('nuisance', 3, `Voie ferrée à ${e.train} m`, 'Mesuré sur la carte IGN.'); }
  return L.sort((x, y) => y.grave - x.grave);
}

// Négocier : on part de ce que vaut la maison, pas du prix affiché. Deux repères indépendants (la cote des maisons du même style et du même état, les ventes réelles autour), moins les défauts à payer.
// Puis on borne par ce qu'un vendeur peut entendre selon l'ancienneté de l'annonce. Chaque étape est gardée dans « calcul » et montrée à la famille.
export function negocier(a, f, tv, ctx) {
  if (!f.prix) return null;
  const E = n => Math.round(n).toLocaleString('fr-FR') + ' €', arg = [], calcul = [], j = ctx.joursEnLigne || 0, c = ctx.comparables, cote = ctx.cote, prix = f.prix, sur = !f.brute && !f.surfaceHaut;
  let marche = null; if (c && c.n >= 5) marche = { ...c, ecart: Math.round((prix / c.mediane - 1) * 100) };
  // 1. La valeur. L'État ne donne pas l'état des maisons vendues : on corrige avec l'effet mesuré sur les annonces.
  const lourd = tv.niveau === 'total' || tv.niveau === 'ruine', corr = 1 + clamp(cote?.etat ?? { ruine: -40, total: -33, partiel: -19, bon: 16 }[tv.niveau] ?? 0, -45, 20) / 100, ventes = marche && marche.mediane * corr;
  let valeur = null; const vendu = cote && cote.v * .95; if (cote && ventes) valeur = vendu * .7 + ventes * .3; else if (cote) valeur = vendu; else if (ventes) valeur = ventes;
  if (cote) calcul.push({ t: `Cote des maisons du même style et du même état (${tv.nom.toLowerCase()})`, v: cote.v }, { t: 'Moins 5 % : ce sont des prix demandés, pas des prix vendus (estimation)', v: arrondi(vendu, 500) });
  if (ventes) calcul.push({ t: `Ventes réelles autour, ${marche.n} maisons${corr === 1 ? '' : `, corrigées de ${Math.round((corr - 1) * 100)} % pour l'état`}`, v: arrondi(ventes, 500) });
  if (cote && ventes) calcul.push({ t: 'Valeur retenue : 70 % la cote, 30 % les ventes', v: arrondi(valeur, 500) });
  // 2. Les défauts écrits dans l'annonce qui ne sont pas déjà dans l'état général.
  const def = tv.postes.filter(p => !p.inclus && !p.nom.startsWith('Isolation')), cout = def.reduce((s, p) => s + p.bas, 0);
  if (cout) { calcul.push({ t: `À déduire : ${def.map(p => p.nom.toLowerCase()).join(', ')}`, v: -cout }); if (valeur) valeur -= cout; }
  // 3. Ce que le vendeur peut entendre.
  const h = a.histo || [], baisse = h.length > 1 ? h[0][1] - h.at(-1)[1] : 0, usage = j >= 365 ? .11 : j >= 180 ? .08 : j >= 90 ? .06 : j < 21 && ctx.dateSure ? .02 : .04, max = clamp((j >= 365 ? .35 : j >= 180 ? .28 : j >= 90 ? .22 : j < 21 && ctx.dateSure ? .12 : .18) + (lourd ? .05 : 0) + (baisse > 0 ? .02 : 0), 0, .4);
  const confiance = !valeur ? 'faible' : cote && ventes && sur && cote.n >= 5 && Math.abs(cote.v / ventes - 1) < .3 ? 'bonne' : sur && cote ? 'moyenne' : 'faible', poids = { bonne: 1, moyenne: .85, faible: .6 }[confiance];
  const simple = prix * (1 - usage) - (valeur ? 0 : cout), vise0 = valeur && valeur < simple ? simple - (simple - valeur) * poids : simple, vise = arrondi(Math.max(vise0, prix * (1 - max)), 500), bute = vise0 < prix * (1 - max);
  calcul.push({ t: `Marge de discussion estimée après ${j >= 60 ? Math.round(j / 30) + ' mois' : j + ' jours'} en ligne`, v: -Math.round(usage * 100), u: '%' });
  const premiere = Math.min(vise - 500, arrondi(Math.max(vise * .94, prix * (1 - max - .06)), 500)), plafond = Math.max(vise, Math.min(prix, arrondi(valeur ? Math.max(vise, valeur < prix ? (vise + Math.min(prix, valeur * 1.12)) / 2 : prix) : prix * (1 - usage / 2), 500)));
  if (valeur) { const e = Math.round((prix / valeur - 1) * 100); if (e > 8) arg.push(`Le prix affiché dépasse de ${e} % la valeur calculée (${E(arrondi(valeur, 500))}) pour ce style et cet état.`); else if (e < -12) arg.push(`Le prix est ${-e} % sous la valeur calculée : peu à gagner en négociant, mais cherchez le défaut qui l'explique.`); else arg.push('Le prix affiché est proche de la valeur calculée : la marge vient surtout des défauts et de la durée de vente.'); }
  if (bute && valeur) arg.push(`Le calcul irait plus bas, mais ${j < 90 ? 'l\'annonce est encore récente' : 'un vendeur accepte rarement une telle baisse d\'un coup'} : commencez là, puis revenez à la charge.`);
  if (j >= 90) arg.push(`En vente depuis au moins ${j} jours${j >= 365 ? ' : personne n\'en a voulu à ce prix' : ''}. Demandez pourquoi elle ne part pas.`); else if (j < 21 && ctx.dateSure) arg.push('Annonce récente : peu de marge. Mieux vaut visiter vite si elle vous plaît.');
  if (baisse > 0) arg.push(`Prix déjà baissé de ${E(baisse)} : le vendeur est prêt à bouger.`);
  for (const p of tv.postes) arg.push(`${p.nom} : ${E(p.bas)} à ${E(p.haut)}${p.inclus ? '' : ', à déduire de l\'offre'}. Venez avec un devis.`);
  if (lourd && !tv.postes.length) arg.push('Gros travaux : venez avec deux devis d\'artisans, c\'est l\'argument le plus solide.');
  if (a.officiel?.isolation?.ensemble === 'insuffisante') arg.push('Isolation jugée insuffisante par le DPE officiel : faites-la chiffrer.');
  if (['E', 'F', 'G'].includes(f.dpe)) arg.push(`DPE ${f.dpe} : le vendeur doit fournir un audit énergétique, qui chiffre les travaux. Demandez-le avant l'offre.`);
  if (confiance === 'faible') arg.push(valeur ? 'Repères peu sûrs ici (surface incertaine ou peu de maisons semblables) : faites estimer avant l\'offre.' : 'Pas assez de repères pour calculer une valeur : demandez deux avis d\'agences avant l\'offre.');
  const pc = x => Math.max(0, Math.round((1 - x / prix) * 100));
  return { bas: pc(plafond), haut: pc(premiere), prixVise: vise, premiereOffre: premiere, plafond, valeur: valeur ? arrondi(valeur, 500) : null, confiance, calcul, semblables: cote?.semblables || [], arguments: arg, marche };
}

const QUESTION_ZONE = 'La maison est-elle dans une zone protégée (monument historique, site classé ou inscrit) ? A-t-on le droit de poser des panneaux solaires et de changer toiture, fenêtres et volets ?';
function conseils(a, f, tv, t, cr, ctx, frais) {
  const v = [], plus = [], moins = [];
  for (const c of cr) { if (c.etat === OUI) plus.push(c.detail); if (c.etat === NON) moins.push(c.detail); }
  for (const c of cr) if (c.etat === PART && c.val <= .5) moins.push(c.detail);
  if (tv.habitable) plus.push('Une partie semble habitable pendant les travaux.');
  if (['A', 'B', 'C', 'D'].includes(f.dpe)) plus.push(`Diagnostic énergétique ${f.dpe === 'D' ? 'correct' : 'bon'} (${f.dpe}).`);
  if (['F', 'G'].includes(f.dpe)) moins.push(`Passoire thermique (DPE ${f.dpe}).`);
  if (!f.dpe) v.push('Demander le DPE : il est absent de l\'annonce.');
  if (!/fosse|assainissement (?:individuel|autonome)|non collectif|tout[- ]a[- ]l'egout|assainissement collectif/.test(t)) v.push('Assainissement non précisé : demander si la maison est au tout-à-l\'égout, sinon le rapport du SPANC.');
  if (/fosse|assainissement (?:individuel|autonome)|non collectif/.test(t)) v.push('Demander le rapport du SPANC (assainissement individuel) : s\'il est non conforme, la remise aux normes incombe à l\'acheteur dans l\'année suivant la vente.');
  if (/fioul|fuel/.test(t)) v.push('Chauffage au fioul : vérifier l\'âge de la chaudière et l\'état de la cuve.');
  if (/puits|forage/.test(t)) v.push('Puits ou forage : demander s\'il est déclaré et s\'il ne tarit pas l\'été.');
  if (/servitude|droit de passage|passage/.test(t)) v.push('Servitude ou droit de passage évoqué : lire l\'acte de propriété.');
  if (/amiante|fibro/.test(t)) v.push('Fibrociment ou amiante : faire chiffrer le retrait.');
  if (cr.find(c => c.id === 'dependance').val >= .7) v.push('Appeler la mairie : la dépendance peut-elle devenir un logement (certificat d\'urbanisme opérationnel, gratuit) ?');
  v.push('Regarder la vue aérienne puis se rendre sur place un jour de semaine, matin et soir, pour écouter la route.');
  v.push('Toiture, charpente, humidité, fissures : visiter avec un artisan avant toute offre.');
  if (ctx.risques?.length) v.push('Risques recensés sur la commune : ' + ctx.risques.join(', ') + '. Lire l\'état des risques remis par le vendeur.');
  return { plus, moins, verifier: v, questions: [frais && questionFrais(frais), ...cr.map(c => c.question), QUESTION_ZONE].filter(Boolean) };
}

// Texte de remplissage du site (formulaire, frais, « non communiquée ») : ce n'est pas une description.
export const creux = t => { const x = sansAccent(t || '').trim(); return !x || /^(?:les informations recueillies (?:sur|dans) ce formulaire|decouvrez les frais a prevoir|description non communiquee)/.test(x); };
