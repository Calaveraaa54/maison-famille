// Les chiffres qui comptent : surface, chambres, terrain. Chaque nombre est relevé partout où il est écrit, avec sa phrase.
// Plusieurs endroits d'accord : confirmé. Désaccord : on montre les deux, jamais un choix en silence.
const NB = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12 }, ORD = { premiere: 1, deuxieme: 2, seconde: 2, troisieme: 3, quatrieme: 4, cinquieme: 5, sixieme: 6, septieme: 7, huitieme: 8 };
const N = '(\\d{1,2}|une?|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze)', nb = x => NB[x] ?? +x;
const ADJ = '(?:(?:tres|autres?|vastes?|grandes?|belles?|petites?|spacieuses?|jolies?|confortables?|agreables?|lumineuses?|bonnes?|superbes?|magnifiques?|charmantes?|immenses?|veritables?|vraies?|generous?es?|genereuses?) )*';
export const plat = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[’‘`]/g, "'").replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/\bm(?:2|\^2|²|etres? carres?)(?![\w])/g, 'm²').replace(/(\d)m²/g, '$1 m²').replace(/(?<![\d,.])(\d{1,3})[ .](?=\d{3}(?!\d))/g, '$1').replace(/\s+/g, ' ');
const phrase = (t, i, l) => { let a = Math.max(0, i - 55), b = Math.min(t.length, i + l + 40); if (a) a = t.indexOf(' ', a) + 1; if (b < t.length) b = Math.max(i + l, t.lastIndexOf(' ', b)); return t.slice(a, b).trim(); };
const ANNEXE = /(?:granges?|dependances?|hangars?|ateliers?|garages?|batiments?|caves?|sous[- ]sols?|greniers?|combles?|etables?|ecuries?|terrasses?|preaux?|terrains?|jardins?|parcs?|parcelles?|prairies?|gites?|studios?|appentis|abris?|bucher|cours?|carport|veranda|remises?|piscine|appartements?|boxe?s?|chais?|pigeonnier|poulailler|bergeries?|auvents?|celliers?|buanderies?|chaufferies?|mezzanines?|local|locaux|boutique|magasin|plateaux?)/;
const PIECE = /(?:cuisines?|sejours?|salons?|salles?|chambres?|entrees?|couloirs?|bureaux?|pieces?|wc|toilettes|paliers?|degagements?|suites?|dressings?|bibliotheque|placards?|hall|etages?|niveau|rez[- ]de[- ]chaussee|rdc|parties?|cote|espaces?|arriere-cuisine|debarras|cheminee)/;
const MAISON = '(?:maison|ferme|fermette|longere|propriete|pavillon|corps de ferme|bourbonnaise|villa|demeure|chalet|moulin|batisse|habitation|ensemble|logis|bien|corps de logis|chaumiere|bastide|manoir|maisonnette)';

// Surfaces écrites dans la description. type : hab (dite habitable), maison (« maison de 120 m² »), brute (au sol, totale, dépendances comprises).
export function surfacesDe(texte) {
  const t = plat(texte), L = [], pousse = (v, type, i, l) => { v = Math.round(parseFloat(String(v).replace(',', '.'))); if (v >= 20 && v <= 1200 && !L.some(x => x.v === v && x.type === type)) L.push({ v, type, ph: phrase(t, i, l) }); };
  const V = '(\\d{2,4}(?:[.,]\\d{1,2})?) ?m²';
  for (const m of t.matchAll(new RegExp(V, 'g'))) {
    const i = m.index, d = Math.max(t.lastIndexOf('. ', i) + 1, t.lastIndexOf(' ; ', i), t.lastIndexOf(' - ', i), i - 130), av = t.slice(d, i), ap = t.slice(i + m[0].length, i + m[0].length + 60);
    if (/\bpar an|kwh|co²?|prix|€ ?\/?$/.test(av.slice(-12)) || /^ ?(?:\/|par |an\b)/.test(ap)) continue;
    // Une pièce, une grange collée « à l'habitation », un seuil légal ou un agrandissement ne sont jamais la surface de la maison.
    if (/moins de $/.test(av) || /(?<!\d )\b(?:piece|sejour|salon|cuisine|chambre|grenier|mezzanine|bureau)(?: de vie| principale| a vivre)? (?:de |d'|environ |pres de |plus de )*$/.test(av) || /(?:grange|garage|hangar|atelier|dependance|remise|cave)[^,;.]{0,40}(?:a|de) (?:l'|la )(?:habitation|maison)[^a-z0-9]{0,4}$/.test(av)) continue;
    const dAnnexe = av.search(new RegExp(ANNEXE.source + '(?![^]*' + MAISON + ')')) >= 0, court = av.slice(-48);
    const annexeAp = new RegExp('^ ?(?:environ |env\\.? )?(?:de |d\'|en )?(?:beau |grand |joli |belle |grande )?' + ANNEXE.source).test(ap);
    const pieceAv = new RegExp(PIECE.source + '[^,;:]{0,28}$').test(court) && !new RegExp(MAISON + '[^,;:.]{0,48}$').test(court);
    const reserve = /(?:possib|potentiel|jusqu'a|creer|amenager|agrandi|r?ajouter|porter|pouvant|amenageable|extension|supplementaire)[^,;.]{0,40}$/.test(av) || /^[^,;.]{0,24}(?:amenageable|a amenager|possible|supplementaire|a renover|de plus)/.test(ap);
    if (/^ ?(?:environ |env\.? )?(?:de surface )?(?:au total |au sol )?hab(?:itables?|\b)/.test(ap)) { if (!(dAnnexe && /gite|studio|appartement|dependance/.test(court)) && !(pieceAv && /etage|niveau|rez|rdc|partie/.test(court))) pousse(m[1], reserve ? 'brute' : 'hab', d, i - d + m[0].length + 14); continue; }
    if (/surface (?:habitable|hab\.?|de vie)[^\d.;]{0,32}$/.test(court) || /(?:habitable|habitation|surface)s? (?:totale |d'environ |environ |de |est de |: ?|sur )*$/.test(court) && /habitable|partie habitation/.test(court)) { pousse(m[1], reserve ? 'brute' : 'hab', d, i - d + m[0].length); continue; }
    if (annexeAp || dAnnexe || pieceAv) continue;
    if (/^ ?(?:environ )?(?:au sol|au total|de surface totale|dependances? comprises?|utiles?|de plancher|exploitables?)/.test(ap) || /(?:surface (?:totale|au sol|utile|developpee|de plancher)|total de|emprise au sol)[^\d.;]{0,20}$/.test(court) || reserve) { pousse(m[1], 'brute', d, i - d + m[0].length + 20); continue; }
    if (new RegExp(MAISON + "s?\\b(?:(?! (?:sur|avec|dans|et|voisine|proche)\\b)[^\\d,;.]){0,60}(?:\\d{1,2} pieces?[^\\d.;]{0,14})?$").test(av.slice(-90)) || /(?:developp|offr|propos|totalis|dispos)\w* (?:une surface )?(?:d'environ |environ |de |d'|pres de |plus de )*$/.test(court)) pousse(m[1], 'maison', d, i - d + m[0].length);
  }
  return L;
}

// Chambres citées. total : « 4 chambres » pris comme total possible ; somme : tout additionné ; rang : « une troisième chambre » veut dire au moins trois.
export function chambresDe(texte) {
  let t = plat(texte).replace(/\b(\d{1,2})(chambres?)\b/g, '$1 $2').replace(/chambres? (?:froides?|d'hotes?(?! )|a coucher)/g, m => /froide/.test(m) ? 'cellier' : 'chambre'), rang = 0, poss = 0, ailleurs = 0, plus = 0; const C = [];
  const re = new RegExp(`(?:\\b${N} |\\b(l'|la |les |cette |chaque |d'|en |sa |ses |ces |des |aux? |de |premiere |deuxieme |seconde |troisieme |quatrieme |cinquieme |sixieme |autre |derniere )?)${ADJ}chambres?\\b(?: n?°? ?(\\d)(?! ?m²|[\\d,.]))?`, 'g');
  for (const m of t.matchAll(re)) {
    const i = m.index, av = t.slice(Math.max(0, i - 70), i), ap = t.slice(i + m[0].length, i + m[0].length + 60), o = Object.keys(ORD).find(k => new RegExp('\\b' + k + ' ' + ADJ + '$').test(t.slice(Math.max(0, i - 24), i + m[0].length).replace(/chambres?.*$/, '')));
    if (/(?<!\ba )amenager[^.;]{0,34}$|\ba amenager (?:en |pour )[^.;,]{0,16}$/.test(av) || /(?:possib\w*|creer|creation|potentiel\w*|jusqu'a|envisag\w*|realiser|pourrai\w*|pouvant|peut|peuvent|transform(?:er|ables?|ation)|eventuell\w*|servir|bureau ou|salon ou|faire(?! office)|utilisee?s?)[^.;]{0,34}$/.test(av) || /^(?:(?! et )[^.;,]){0,16}(?:possibles?|a creer|potentielles?|a amenager|envisageables?|supplementaires? (?:possible|a (?:creer|amenager|prevoir)))/.test(ap) || /(?:grange|dependance|gite|studio|annexe|appartement|maisonnette|logement independant|deuxieme maison|seconde maison|petite maison)[^.]{0,60}$/.test(av) && !/maison principale[^.]{0,40}$/.test(av)) { const pn = m[1] && /possib|creer|creation|potentiel|amenager|envisag|realiser/.test(av.slice(-50) + ap.slice(0, 26)) ? nb(m[1]) : 0; if (pn > 0 && pn < 8) poss = Math.max(poss, pn); if (/(?:gite|studio|appartement|maisonnette|deuxieme maison|seconde maison|petite maison|logement independant)[^.]{0,68}$/.test(av) && (m[1] || /[,:] ?$/.test(av))) ailleurs += m[1] ? nb(m[1]) : 1; continue; }
    if (/\b(?:amenagee?|convertie?|transformee?) en $/.test(av + (m[2] || ''))) { plus++; continue; }
    if (o && /\bou (?:une |la |en )?$/.test(av)) continue;
    if (o) { rang = Math.max(rang, ORD[o]); C.push({ n: 1, o: 1, i, l: m[0].length }); continue; }
    if (m[3]) { rang = Math.max(rang, +m[3]); C.push({ n: 1, o: 1, i, l: m[0].length }); continue; }
    if (m[1]) { const n = nb(m[1]); if (n > 0 && n < 16) C.push({ n, i, l: m[0].length, dont: /\bdont\b[^.;,•]{0,55}$/.test(av) }); }
    else if (/^chambre(?!s)/.test(m[0].trim()) && !/^ ?(?:d'appoint|d'amis? (?:possible|ou)|d'hotes?|ou )/.test(ap) && /(?:^|[,;:.\-+•*(/|]|\bet|\d ?m²\)?|amenagee? en|convertie? en|transformee? en) ?$/.test(av)) C.push({ n: 1, i, l: m[0].length }); // « entrée, chambre, cuisine »
  }
  for (const m of t.matchAll(/(?:une|la|sa|belle|grande|vaste|,|et|\+) (?:belle |grande |superbe |vaste |magnifique )?suite parentale|(?:^|[,.;:+-] ?)suite parentale/g)) if (!/(?:possib\w*|creer|creation|amenager)[^.;,]{0,20}$/.test(t.slice(Math.max(0, m.index - 45), m.index)) && !(/^(?:une|la|sa|belle|grande|vaste)/.test(m[0]) && /chambre(?!s)[^.;,]{0,24}$/.test(t.slice(Math.max(0, m.index - 34), m.index))) && !C.some(c => c.suite)) C.push({ n: 1, i: m.index, l: m[0].length, suite: 1 });
  if (!C.length) return { est: null, cand: [], possibles: poss, ph: '' };
  C.sort((a, b) => a.i - b.i);
  // « Maison 3 chambres … cette maison de 3 chambres » : la même phrase d'accroche répétée ne compte qu'une fois.
  const NIV = /rez[- ]de|\brdc\b|\betages?\b|\bniveau\b|\bautres\b|supplementaire|second|sous[- ]sol/; for (let j = 1; j < C.length; j++) if (C[j].n > 1 && C[j].n === C[j - 1].n && !C[j].dont && !NIV.test(t.slice(0, C[j].i + 60))) C.splice(j--, 1);
  const L = C.filter(c => !c.dont), max = Math.max(...C.map(c => c.n)), somme = L.reduce((p, c) => p + c.n, 0), un = L[0] || C[0], reste = somme - un.n;
  // « 4 chambres » en tête, puis le détail par étage : c'est un résumé. Sans résumé, les étages s'additionnent.
  const avant = t.slice(0, un.i), detail = /rez[- ]de|\brdc\b|\betages?\b|\bniveau\b|plain[- ]pied (?:se|:|,)/.test(avant.slice(-420)), tete = un.n > 1 && un.n === max && !detail && L.length > 1, repete = tete && reste > max && L.slice(1).some(c => c.n === un.n), resume = tete && reste <= max;
  plus += (t.match(/\bdortoir\b/g) || []).length ? 1 : 0;
  // Total écrit noir sur blanc (« 4 chambres au total », « soit 5 chambres. ») : il l'emporte sur l'addition.
  const ecrit = Math.max(0, ...[...t.matchAll(new RegExp(`(?:\\b${N} ${ADJ}chambres? (?:au total|en tout)|(?:\\bsoit(?: un total de)?|total de|en tout,?) ${N} ${ADJ}chambres?(?= ?(?:[.;,!]|$|au total|en tout)))`, 'g'))].map(m => nb(m[1] || m[2])).filter(n => n > 0 && n < 16));
  const est = ecrit >= max ? ecrit : Math.max(resume ? un.n : repete ? reste : somme, rang), cand = [...new Set([est, plus ? est + plus : 0, resume && (reste === un.n || plusieursLogements(t) || /\ble (?:2eme|second|deuxieme) avec\b/.test(t)) ? somme : 0, ailleurs ? est + ailleurs : 0, ...(C.length >= 4 ? [somme, max] : []), ailleurs ? somme + ailleurs : 0].filter(x => x > 0))];
  return { est, cand, possibles: poss, n: C.length, ph: C.slice(0, 5).map(c => phrase(t, c.i, c.l)).filter((x, z, T) => T.indexOf(x) === z).join(' … ').slice(0, 260) };
}

// Plusieurs logements dans la même annonce : le total du site et la surface de la maison principale ne se contredisent pas.
export const plusieursLogements = texte => /(?:deux|trois|2|3) (?:maisons|logements|habitations|batisses|appartements)|(?:seconde|deuxieme|2eme|2nde|autre|petite) (?:maison|habitation|batisse)\b|(?:maison|habitation) principale|maisonnette|logement independant|\bson gite|gites? (?:de \d|independant|attenant|amenage)|\bstudio (?:independant|attenant|de \d|amenage)|appartement (?:independant|annexe)|premiere maison|deux parties (?:habit|distinct|independ)|plusieurs (?:batiments distincts|maisons)/.test(plat(texte));
const pres = (k, a, b) => k === 'chambres' ? a === b : k === 'surface' ? Math.abs(a - b) <= Math.max(2, Math.max(a, b) * .02) : Math.abs(a - b) <= Math.max(15, Math.max(a, b) * .03);
const OU = { tableau: 3, liste: 4, titre: 2, donnees: 1, fiche: 1 };

// Décide pour une maison. annonces : [{ site, texte, rel:{surface:[{v,ou,ph}],chambres:[…]} }]. Rend { v, haut, etat, preuves, possibles, logements }.
// etat : confirme (deux endroits d'accord), seul (écrit à un seul endroit), contredit (deux valeurs différentes : v est la plus prudente, haut l'autre).
export function decider(k, annonces) {
  const P = []; let poss = 0; const log = annonces.some(a => plusieursLogements(a.texte)), vusT = new Set();
  for (const a of annonces) {
    for (const x of a.rel?.[k] || []) P.push({ v: x.v, ou: x.ou, site: a.site, ph: x.ph || '' });
    const cle = plat(a.texte).replace(/[^a-z0-9]/g, '').slice(30, 150); if (vusT.has(cle)) continue; vusT.add(cle);
    if (k === 'surface') for (const x of surfacesDe(a.texte)) P.push({ v: x.v, ou: 'texte', type: x.type, site: a.site, ph: x.ph });
    else if (k === 'chambres') { const c = chambresDe(a.texte); poss = Math.max(poss, c.possibles || 0); if (c.est) P.push({ v: c.est, cand: c.cand, n: c.n, ou: 'texte', site: a.site, ph: c.ph }); }
  }
  // Surface invraisemblable (800 m² sur un site, 85 m² partout ailleurs) : écartée du calcul, mais toujours signalée.
  let ecarte = 0; if (k === 'surface' && !log) { const Q = P.filter(p => p.type !== 'brute'), nb = v => Q.filter(p => pres(k, p.v, v)).length, ref = (Q.find(p => p.type === 'hab') || [...Q].sort((a, b) => nb(b.v) - nb(a.v) || (b.ou === 'texte') - (a.ou === 'texte') || a.v - b.v)[0])?.v; const total = [...new Set(Q.filter(p => p.ou === 'texte').map(p => p.v))].reduce((x, y) => x + y, 0); if (ref) for (const p of Q) if ((p.v > ref * 2.5 || p.v < ref / 2.5) && !(total > ref && pres(k, p.v, total)) && !(total > ref && p.ou === 'texte' && Q.some(q => q.ou !== 'texte' && pres(k, q.v, total)))) { p.type = 'hors'; ecarte = p.v; } }
  const F = P.filter(p => p.ou !== 'texte' && p.type !== 'hors'), X = P.filter(p => p.ou === 'texte' && p.type !== 'brute' && p.type !== 'hors'), fin = (v, etat, haut, plus = {}) => ({ v, etat, ...(haut && haut !== v ? { haut } : {}), ...(poss && k === 'chambres' ? { possibles: poss } : {}), ...(ecarte ? { ecarte } : {}), ...plus, preuves: nettes(P) });
  if (!F.length && !X.length) { const b = P.find(p => p.type === 'brute'); return b ? { v: null, etat: 'brute', brute: b.v, preuves: nettes(P) } : null; }
  // Valeur de chaque site : le tableau et la liste des pièces l'emportent sur le titre et les données cachées.
  const parSite = new Map(); for (const p of F) { const o = parSite.get(p.site), dit = x => X.some(y => y.cand ? y.cand.includes(x.v) : pres(k, y.v, x.v)); if (!o || OU[p.ou] > OU[o.ou] && !dit(o) || dit(p) && !dit(o)) parSite.set(p.site, p); }
  const V = [...parSite.values()].map(p => p.v), compte = v => F.filter(p => pres(k, p.v, v)).length, groupes = []; for (const v of V) if (!groupes.some(g => pres(k, g, v))) groupes.push(v); groupes.sort((a, b) => compte(b) - compte(a) || a - b);
  const memeQue = (x, v) => x.cand ? x.cand.includes(v) : pres(k, x.v, v);
  if (!X.length) return groupes.length > 1 ? fin(Math.min(...groupes), 'contredit', Math.max(...groupes)) : fin(groupes[0], parSite.size > 1 ? 'confirme' : 'seul');
  if (!F.length) { const hab = X.filter(x => x.type === 'hab'), Y = hab.length ? hab : X, u = [...new Set(Y.map(x => x.v))]; if (log && u.length > 1 && k === 'surface') return fin(Math.max(...u), 'seul', null, { logements: 1, principale: Math.max(...u) }); return u.length > 1 && !u.every(v => pres(k, v, u[0])) ? fin(Math.min(...u), 'contredit', Math.max(...u)) : fin(u[0], 'seul'); }
  const dit = groupes.find(v => X.some(x => memeQue(x, v))) ?? [...new Set(F.map(p => p.v))].find(v => X.some(x => memeQue(x, v)));
  if (dit != null) { const autres = groupes.filter(v => !pres(k, v, dit)), hab = k === 'surface' && X.filter(x => x.type === 'hab' && !pres(k, x.v, dit)); if (hab && hab.length && !log && !X.some(x => x.type === 'hab' && pres(k, x.v, dit))) return fin(Math.min(dit, hab[0].v), 'contredit', Math.max(dit, hab[0].v)); return autres.length && k === 'surface' && autres.some(v => Math.abs(v - dit) > dit * .05) ? fin(Math.min(dit, ...autres), 'contredit', Math.max(dit, ...autres)) : fin(dit, 'confirme'); }
  const f = groupes[0];
  if (k === 'chambres') { const e = X[0].v; if (poss && f === e + poss) return fin(e, 'confirme', null, { compteesEnTrop: poss }); if (e > f && (X[0].n >= 4 || e > f * 1.5)) return fin(f, 'seul'); return fin(Math.min(f, e), 'contredit', Math.max(f, e)); }
  const parts = [...new Set(X.map(x => x.v))], somme = parts.reduce((a, b) => a + b, 0); if (parts.length > 1 && pres(k, somme, f)) return fin(f, 'confirme', null, { logements: 1, principale: Math.max(...parts) });
  const pr = Math.max(...parts), xp = X.find(x => x.v === pr), annexe = /(?:seconde|deuxieme|autre|petite) (?:maison|habitation)[^.]{0,60}$/.test(xp.ph.split(String(pr))[0]);
  if (log && pr < f) return parts.length > 1 && somme > f * 1.1 ? fin(f, 'contredit', somme, { logements: 1, principale: pr }) : fin(f, 'seul', null, { logements: 1, ...(annexe ? {} : { principale: pr }) });
  const hab = X.filter(x => x.type === 'hab').map(x => x.v), prudents = hab.length ? hab : parts.filter(v => v > f * .4); return fin(Math.min(f, ...prudents), 'contredit', Math.max(f, pr));
}
const nettes = P => { const S = new Set(), O = { texte: 0, tableau: 1, liste: 1, titre: 2, fiche: 2, donnees: 3 }; return [...P].sort((a, b) => O[a.ou] - O[b.ou]).filter(p => { const c = p.v + '|' + (p.ou === 'texte' ? 't' + p.ph.slice(0, 30) : p.site + (['donnees', 'titre', 'fiche', 'tableau'].includes(p.ou) ? 'x' : p.ou)); return !S.has(c) && S.add(c); }).slice(0, 6).map(p => ({ v: p.v, ou: p.ou, site: p.site, ph: p.ph.trim().slice(0, 200), ...(p.type === 'brute' ? { brute: 1 } : p.type === 'hors' ? { hors: 1 } : {}) })); };
