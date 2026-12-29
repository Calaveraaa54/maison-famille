// Programme principal : node moteur/veille.mjs [--deps=03] [--fiches=400] [--minutes=50] [--hors-ligne] [--source=id]
import fs from 'node:fs'; import { createHash } from 'node:crypto';
import { page, json } from './reseau.mjs'; import { sources } from './sources.mjs';
import { lireListe, lirePlan, lireFiche, decode, prixDans } from './lecture.mjs';
import { chargerCommunes, chargerVentes, comparables, trajets, risques, lire } from './reperes.mjs';
import { dateAnnonce, histoPrix, mesuresDpe, dpeOfficiel, alentours } from './enquete.mjs'; import { analyser, anciennete, sansAccent, extraireFaits, memeTexte } from '../site/analyse.mjs'; import { alerter } from './alertes.mjs';
const arg = (n, d) => process.argv.find(x => x.startsWith(`--${n}=`))?.split('=')[1] ?? (process.argv.includes('--' + n) ? true : d);
const cfg = lire('config.json'), deps = arg('deps', cfg.departements.join(',')).split(','), fin = Date.now() + arg('minutes', 50) * 6e4, maxFiches = +arg('fiches', 1500);
const jour = new Date().toISOString().slice(0, 10), B = lire('donnees/base.json', { annonces: {}, sante: {} }), T = lire('prive/textes.json', {});
const A = B.annonces, premier = !Object.keys(A).length, HORS = cfg.criteres.prixMax * 1.03;
const sauver = () => { fs.mkdirSync('prive', { recursive: true }); fs.writeFileSync('donnees/base.json', JSON.stringify(B)); fs.writeFileSync('prive/textes.json', JSON.stringify(T)); };
const SRC = new Map(sources(cfg.departements).map(s => [s.id, s]));
const com = await chargerCommunes([...new Set([...cfg.departements, ...cfg.departementsVoisins])]);

const initiales = new Set(sources(cfg.departements).map(s => s.id).filter(id => !B.sante[id]?.dernierSucces)); // premier passage sur un site : ses annonces ne sont pas « nouvelles »
function noter(url, src, x) {
  let a = A[url]; if (!a) a = A[url] = { url, src: src.id, vu1: jour, vuT: new Date().toISOString().slice(0, 16), histo: [], ...(initiales.has(src.id) ? { init: true } : {}) };
  a.vuN = jour; delete a.retiree; a.absences = 0;
  // Prix vu dans une liste : provisoire. Une fois la fiche lue, il ne sert plus qu'à repérer un changement.
  if (x.prixListe) { if (a.fiche) { if (a.prixListe && a.prixListe !== x.prixListe) a.refaire = true; } else a.prix = x.prixListe; a.prixListe = x.prixListe; }
  if (x.prix && a.histo.at(-1)?.[1] !== x.prix) a.histo.push([jour, x.prix]); if (x.prix) a.prix = x.prix;
  for (const k of ['titre', 'surface', 'terrain', 'chambres', 'pieces', 'dpe', 'insee', 'maj', 'mise', 'misePar', 'kwh', 'ges', 'passe']) if (x[k]) a[k] = x[k];
  if (x.photos?.length) a.photos = x.photos; if (x.texte && (x.fiche || x.texte.length > (T[url]?.length || 0))) T[url] = x.texte;
  return a;
}
async function parcourir(s) {
  const st = { nom: s.nom, type: s.type, dep: s.dep, ville: s.ville, date: jour, vues: 0, nouvelles: 0, pages: 0, complet: false }, vus = new Set(); let url = s.depart; const villes = new Set();
  try {
    if (s.type === 'notaires') for (let n = 1; n <= 40; n++) {
      const r = await page(s.api(n)); if (r.statut !== 200) throw new Error('HTTP ' + r.statut); const j = JSON.parse(r.texte); st.pages++;
      for (const x of j.annonceResumeDto || []) { const u = x.urlDetailAnnonceFr; if (!u || x.viager === 'OUI') continue; vus.add(u); if (!A[u]) st.nouvelles++;
        noter(u, s, { prix: x.prixTotal || x.prixAffiche, surface: x.surface, terrain: x.surfaceTerrain, chambres: x.nbChambres, pieces: x.nbPieces, insee: x.inseeCommune, titre: `Maison ${x.nbPieces ? x.nbPieces + ' pièces ' : ''}${x.surface ? x.surface + ' m² ' : ''}à ${x.communeNom}`, texte: x.descriptionFr, photos: [x.urlPhotoPrincipale].filter(Boolean), mise: x.dateCreation?.slice(0, 10), misePar: 'date donnée par la page' }); }
      if (n >= (j.nbPages || 1)) { st.complet = true; break; }
    } else for (let n = 1; n <= (s.maxPages || 10); n++) {
      if (Date.now() > fin) break;
      if (!s.fnaim) url = s.pages(n);
      let r; try { r = await page(url); } catch (e) { if (n > 1 && /redirect/.test(e.cause?.message || '')) { st.limite = `Le site s'arrête après ${n - 1} pages`; break; } throw e; } if (r.statut !== 200) { if (n > 1) { st.complet = true; break; } throw new Error('HTTP ' + r.statut); }
      st.pages++; let l = s.plan ? lirePlan(r.texte, s.re) : lireListe(r.texte, r.url, s.re, s.prixAvant); if (s.communes) for (const m of r.texte.matchAll(/href="([^"]+)"/g)) if (s.communes.test(m[1])) villes.add(new URL(m[1], r.url).href); const neufs = l.filter(x => !vus.has(x.url)); if (!neufs.length) { st.complet = n > 1 || !s.maxPages || s.maxPages === 1; break; }
      for (const x of neufs) { vus.add(x.url); if (!A[x.url]) st.nouvelles++; const a = noter(x.url, s, s.prixListe === false ? {} : { prixListe: x.prix }); if (!a.liste && s.prixListe !== false) a.liste = x.texte.slice(0, 260); }
      if (s.maxPages === 1) { st.complet = true; break; }
      if (s.fnaim) { const L = [...r.texte.matchAll(/["']([^"'\s]*[?&;]ip=\d+[^"'\s]*)["']/g)].map(m => decode(m[1])).filter(h => new RegExp(`[?&]ip=${n + 1}(?:&|$)`).test(h)), suite = L.find(h => /VENTE(?:\+|%20)asc/.test(h)) || L[0]; if (!suite) { st.complet = true; break; } url = new URL(suite, r.url).href; if (neufs.filter(x => x.prix > HORS).length > neufs.length * .8) { st.complet = true; break; } }
    }
    // Portail limité à quelques pages par recherche : on reprend commune par commune.
    if (villes.size) st.complet = true;
    for (const v of villes) for (let n = 1; n <= 5; n++) {
      if (Date.now() > fin) { st.complet = false; break; } const r = await page(v + (n > 1 ? '?p=' + n : '')); if (r.statut !== 200) break; st.pages++;
      const neufs = lireListe(r.texte, r.url, s.re).filter(x => !vus.has(x.url)); if (!neufs.length) break; if (n === 5) st.complet = false;
      for (const x of neufs) { vus.add(x.url); if (!A[x.url]) st.nouvelles++; const a = noter(x.url, s, { prixListe: x.prix }); if (!a.liste) a.liste = x.texte.slice(0, 260); }
    }
    if (!vus.size) throw new Error('Aucune annonce reconnue : la page a peut-être changé');
    st.vues = vus.size; st.ok = true;
    if (st.complet) for (const a of Object.values(A)) if (a.src === s.id && !vus.has(a.url) && !a.retiree) { a.absences = (a.absences || 0) + 1; if (a.absences >= 2) a.retiree = jour; }
  } catch (e) { st.ok = false; st.vues = vus.size; st.erreur = e.code === 'REFUS' ? 'Le site refuse les robots' : e.message; }
  const av = B.sante[s.id]; st.echecs = st.ok ? 0 : (av?.echecs || 0) + 1; st.dernierSucces = st.ok ? jour : av?.dernierSucces || null; B.sante[s.id] = st;
  console.log(`${st.ok ? 'OK ' : 'KO '} ${s.id.padEnd(20)} pages ${st.pages} vues ${st.vues} nouvelles ${st.nouvelles} ${st.complet ? 'complet' : 'partiel'} ${st.erreur || ''}`);
}

if (!arg('hors-ligne')) {
  let S = sources(deps); if (arg('source')) S = S.filter(s => s.id.startsWith(arg('source')));
  const parHote = Map.groupBy(S, s => new URL((s.api || s.pages || (() => s.depart))(1)).host);
  await Promise.all([...parHote.values()].map(async g => { for (const s of g) await parcourir(s); })); sauver();
  for (const id in B.sante) if (!sources(cfg.departements).some(s => s.id === id)) delete B.sante[id];

  // Fiches détaillées : seulement les annonces plausibles, jamais relues sans raison.
  const plausible = a => !a.retiree && (!a.prix || a.prix <= HORS) && (!a.insee || !a.src.startsWith('notaires') || deps.includes(a.insee.slice(0, 2)));
  const urls = Object.values(A).filter(a => plausible(a) && (!a.fiche || a.refaire || !T[a.url] || (Date.parse(jour) - Date.parse(a.fiche)) / 864e5 >= (SRC.get(a.src)?.prixListe === false ? 4 : 21))).sort((a, b) => (a.essais || 0) - (b.essais || 0) || !!T[a.url] - !!T[b.url] || (a.fiche || '').localeCompare(b.fiche || '')).slice(0, maxFiches);
  const g = Map.groupBy(urls, a => new URL(a.url).host); console.log('Fiches à lire :', urls.length, [...g].map(([h, l]) => h + ' ' + l.length).join(', '));
  let lues = 0, err = 0; const ecarts = {}; const bloque = new Set();
  await Promise.all([...g].map(async ([h, l]) => { for (const a of l) { if (Date.now() > fin || bloque.has(h)) break; try {
    if (a.src.startsWith('notaires')) {
      const id = a.url.match(/(\d+)$/)?.[1], r = await page(`https://www.immobilier.notaires.fr/pub-services/inotr-www-annonces/v1/annonces/${id}`, 1500); if (r.statut === 404) { a.retiree = jour; continue; } if (r.statut !== 200) throw new Error('HTTP ' + r.statut);
      const j = JSON.parse(r.texte), desc = [], photos = []; let dpe = null;
      const voir = o => { for (const [k, v] of Object.entries(o || {})) { if (v && typeof v === 'object') { if (k === 'vga' && v.url) photos.push(v.url); else voir(v); } else if (/^desc/i.test(k) && typeof v === 'string') desc.push(v); else if (/(?:classe|lettre|etiquette).*(?:energ|dpe|conso)|^dpe$|(?:energ|conso).*classe/i.test(k) && /^[A-G]$/.test(v)) dpe ??= v; } }; voir(j);
      noter(a.url, { id: a.src }, { prix: a.prix, texte: desc.sort((x, y) => y.length - x.length)[0]?.slice(0, 5000), photos: photos.slice(0, 8), dpe }); a.fiche = jour; lues++; continue;
    }
    const r = await page(a.url, 1500); if (r.statut === 404 || r.statut === 410) { a.retiree = jour; continue; } if (r.statut !== 200) throw new Error('HTTP ' + r.statut);
    const f = lireFiche(r.texte, r.url); if (f.retiree) { a.retiree = jour; continue; }
    const src = a.src, s = SRC.get(src) || {}, p = s.prixListe === false ? f.prix : f.sur && f.prix ? f.prix : a.prix || f.prix;
    if (a.prix && f.sur && f.prix && Math.abs(a.prix - f.prix) > 500) ecarts[src] = (ecarts[src] || 0) + 1;
    const x0 = {}; const slug = s.commune && a.url.match(s.commune)?.[1]; const c = com.trouver([f.cp && !slug ? f.cp + ' ' + f.titre : null, slug, a.url, f.titre, f.titrePage, a.liste, f.texte.slice(0, 300)], s.dep || '03'); if (c) a.insee = c.insee;
    const dt = dateAnnonce(r.texte, r.url), hp = histoPrix(r.texte), md = mesuresDpe(r.texte, f.page || f.texte); if (hp.length > 1 && hp.at(-1)[1] === p) x0.passe = hp; if (dt) { x0.mise = a.mise && a.mise < dt.date ? a.mise : dt.date; x0.misePar = dt.preuve; } if (md) { x0.kwh = md.kwh; x0.ges = md.ges; }
    noter(a.url, { id: a.src }, { ...x0, prix: p, titre: src.startsWith('notaires') ? a.titre : f.titre, texte: f.texte, fiche: true, photos: f.photos.length ? f.photos : a.photos, dpe: f.dpe, ...f.faits, prix: p, ...(src.startsWith('notaires') ? { surface: a.surface, terrain: a.terrain } : {}) }); a.fiche = jour; delete a.refaire; if (++lues % 100 === 0) { console.log('  fiches lues', lues); sauver(); }
  } catch (e) { err++; a.essais = (a.essais || 0) + 1; if (e.code === 'REFUS') bloque.add(h); } } }));
  if (Object.keys(ecarts).length) console.log('Prix de liste corrigés par la fiche :', ecarts);
  console.log(`Fiches lues ${lues}, erreurs ${err}`, [...bloque].join(' ')); sauver();
}

// Analyse, dédoublonnage et publication
const vivantes = Object.values(A).filter(a => !a.retiree && a.prix && a.prix <= HORS && a.insee && T[a.url] && cfg.departements.includes(a.insee.slice(0, 2)));
const ventes = await chargerVentes(cfg.departements), tr = await trajets(com, cfg.foyers, new Set(vivantes.map(a => a.insee))), S = new Map(sources(cfg.departements).map(s => [s.id, s]));
const pre = vivantes.map(a => { const f = extraireFaits('', T[a.url]); return { a: { ...a, texte: T[a.url], ...(a.surface && a.surface === a.terrain ? { surface: f.surface || null } : {}), ...(f.enSus?.includes(a.terrain) ? { terrain: f.terrain || null } : {}) } }; });
let enquetes = 0, trouves = 0, ratees = 0; const groupes = []; const idx = new Map();
// Même maison : même commune et chiffres voisins, ou mêmes surface et terrain au mètre près (les portails changent parfois la commune, les agences le prix).
const ecartOk = (x, y, abs, rel) => x && y ? Math.abs(x - y) <= Math.max(abs, y * rel) : null, idx2 = new Map();
const pareil = (a, b) => { const s = ecartOk(a.surface, b.surface, 3, 0), t = ecartOk(a.terrain, b.terrain, 10, .1), p = Math.abs(a.prix - b.prix) / b.prix; if (p <= .2 && a.surface && a.surface === b.surface && a.terrain > 300 && a.terrain === b.terrain) return true;
  return p <= .04 && (s === true && t !== false || t === true && (s !== false || Math.abs(a.surface - b.surface) <= b.surface * .25) || sansAccent(a.texte).slice(0, 90) === sansAccent(b.texte).slice(0, 90) || memeTexte(a.texte, b.texte)); };
const idxPrix = new Map(); // même prix et même texte dans deux communes : même maison
for (const x of pre.sort((p, q) => q.a.texte.length - p.a.texte.length)) { const a = x.a, k2 = a.surface && a.terrain > 300 && [a.prix, a.surface, a.terrain].join('|'), g = (idx.get(a.insee) || []).find(g => g.some(y => pareil(a, y.a))) || (k2 && idx2.get(k2)) || (idxPrix.get(a.prix) || []).find(g => ecartOk(a.surface, g[0].a.surface, 3, 0) !== false && memeTexte(a.texte, g[0].a.texte)); if (g) g.push(x); else { const n = [x]; groupes.push(n); idx.set(a.insee, [...(idx.get(a.insee) || []), n]); idxPrix.set(a.prix, [...(idxPrix.get(a.prix) || []), n]); if (k2) idx2.set(k2, n); } }
// Communes différentes pour la même maison : la plus petite est la vraie, la grande sert de repère aux portails.
for (const g of groupes) { const pop = x => com.parInsee.get(x.a.insee)?.pop ?? 1e9, v = g.reduce((p, q) => pop(q) < pop(p) ? q : p); if (v.a.insee !== g[0].a.insee) g[0].a.insee = v.a.insee; }
const R = await risques(new Set(groupes.map(g => g[0].a.insee))), Z = cfg.zoneFavorite, sortie = [], ecart = {};
for (const g of groupes) {
  const a = g[0].a, c = com.parInsee.get(a.insee), m = { ...a }; for (const y of g.slice(1)) for (const k of ['surface', 'terrain', 'chambres', 'pieces', 'dpe']) if (!m[k] && y.a[k]) m[k] = y.a[k];
  // Plusieurs agences décrivent parfois la même maison : on lit tous les textes réellement différents.
  const tx = []; for (const y of g) if (!tx.some(z => sansAccent(z).replace(/\W/g, '').includes(sansAccent(y.a.texte).replace(/\W/g, '').slice(40, 120)))) tx.push(y.a.texte); m.texte = tx.slice(0, 4).join(' . ');
  m.photos = g.map(y => y.a.photos || []).sort((p, q) => q.length - p.length)[0];
  m.prix = Math.min(...g.map(y => y.a.prix)); const pv = [...new Set(g.map(y => y.a.prix))].sort((p, q) => p - q); if (pv.at(-1) > pv[0] * 1.01) m.prixVus = [pv[0], pv.at(-1)]; const vu1 = g.map(y => y.a.mise && y.a.mise < y.a.vu1 ? y.a.mise : y.a.vu1).sort()[0], datee = g.map(y => y.a).filter(y => y.mise).sort((p, q) => p.mise.localeCompare(q.mise))[0];
  for (const k of ['kwh', 'ges']) if (m[k] == null) m[k] = g.map(y => y.a[k]).find(v => v != null); const src0 = A[a.url]; m.officiel = src0.officiel; m.alentours = src0.alentours;
  const passe = g.map(y => y.a.passe || []).sort((p, q) => q.length - p.length)[0], rel = g.map(y => y.a.histo).sort((p, q) => q.length - p.length)[0], histo = passe.length ? [...passe, ...rel.filter(x => x[0] > passe.at(-1)[0] && x[1] !== passe.at(-1)[1])] : rel, ctx = { commune: c.nom, population: c.pop, trajets: tr[a.insee], risques: R[a.insee], dateSure: !!datee, joursEnLigne: Math.round((Date.parse(jour) - Date.parse(vu1)) / 864e5) };
  const pr = analyser({ ...m, histo }, cfg, ctx); ctx.comparables = comparables(ventes, c, pr.faits); const r = analyser({ ...m, histo }, cfg, ctx);
  if (r.avis === 'ecartee') { for (const k of r.redhibitoires) { const n = k.replace(/ \(.*/, ''); ecart[n] = (ecart[n] || 0) + 1; } }
  if (r.avis !== 'ecartee' && m.kwh && m.officiel === undefined && enquetes < 700 && !arg('hors-ligne')) { enquetes++;
    try { m.officiel = src0.officiel = await dpeOfficiel({ ...m, insee: a.insee, surface: pr.faits.surface }); if (m.officiel?.xy) m.alentours = src0.alentours = await alentours(m.officiel.xy); if (m.officiel?.trouve) { trouves++; Object.assign(r, analyser({ ...m, histo }, cfg, ctx)); } } catch { ratees++; } }
  const zone = c.lat <= Z.nord && c.lat >= Z.sud && c.lon >= Z.ouest && c.lon <= Z.est;
  if (r.avis === 'ecartee' && r.note < 60) continue;
  const id = g.map(y => A[y.a.url].id).find(Boolean) || createHash('sha1').update(a.url).digest('hex').slice(0, 12); for (const y of g) A[y.a.url].id = id;
  sortie.push({ id, titre: m.titre, commune: c.nom, cp: c.cp[0], dep: c.dep, lat: c.lat, lon: c.lon, pop: c.pop, zone, vu1, vuN: g.map(y => y.a.vuN).sort().at(-1), decouverte: g.map(y => y.a.vuT || y.a.vu1).sort()[0], nouveau: !g.some(y => y.a.init) && g.every(y => (Date.parse(jour) - Date.parse(y.a.vu1)) / 864e5 <= 2), histo, age: anciennete(ctx.joursEnLigne, vu1, datee ? datee.misePar : 'première fois vue par le robot'), officiel: m.officiel?.trouve ? { ...m.officiel, xy: undefined } : null, alentours: m.alentours || null, kwh: m.kwh || null, ges: m.ges ?? null, trajets: ctx.trajets || null, risques: R[a.insee] || [], photos: m.photos.slice(0, 8), extrait: tx[0].replace(/\s+/g, ' ').slice(0, 280), liens: [...g].sort((p, q) => /paruvendu|lesiteimmo|fnaim/.test(p.a.src) - /paruvendu|lesiteimmo|fnaim/.test(q.a.src)).map(y => ({ nom: S.get(y.a.src)?.nom || y.a.src, url: y.a.url, prix: y.a.prix })), ...r });
}
// Texte momentanément absent (mémoire du robot vidée) : on garde l'analyse précédente tant que l'annonce est en ligne.
const deja = new Set(sortie.flatMap(x => x.liens.map(l => l.url))); let gardees = 0;
const anciennes = fs.existsSync('site/data/f') ? fs.readdirSync('site/data/f').flatMap(f => Object.values(lire('site/data/f/' + f, {}))) : [];
for (const x of anciennes) if (!x.liens.some(l => deja.has(l.url)) && x.liens.some(l => A[l.url] && !A[l.url].retiree && !T[l.url])) { sortie.push({ ...x, nouveau: false }); gardees++; }
if (gardees) console.log('Analyses précédentes gardées :', gardees);
const legere = x => ({ id: x.id, commune: x.commune, cp: x.cp, dep: x.dep, lat: x.lat, lon: x.lon, zone: x.zone, vu1: x.vu1, decouverte: x.decouverte, nouveau: x.nouveau, photos: x.photos.slice(0, 1), liens: x.liens.map(l => ({ url: l.url })), faits: x.faits, note: x.note, avis: x.avis, redhibitoires: x.redhibitoires, criteres: x.criteres.map(c => ({ id: c.id, etat: c.etat })), travaux: { niveau: x.travaux.niveau, nom: x.travaux.nom, bas: x.travaux.bas, haut: x.travaux.haut }, couts: x.couts && { prix: x.couts.prix }, nego: x.nego && { haut: x.nego.haut }, age: x.age, histo: x.histo.length > 1 ? [x.histo[0], x.histo.at(-1)] : [], trajets: x.trajets, extrait: x.extrait.slice(0, 110), titre: x.titre.slice(0, 80), leger: 1 });
sortie.sort((p, q) => (p.avis === 'ecartee') - (q.avis === 'ecartee') || q.note - p.note);
if (!sortie.length) { console.error('ARRÊT : aucune annonce à publier, le site garde les données précédentes.'); process.exit(1); }
console.log(`Registre officiel des DPE : ${enquetes} recherches, ${trouves} maisons identifiées, ${ratees} échecs`);
const N = k => sortie.filter(x => x.avis === k).length, resume = { suivies: Object.values(A).filter(a => !a.retiree).length, analysees: vivantes.length, uniques: groupes.length, pepites: N('pepite'), etudier: N('etudier'), moyennes: N('moyenne'), raisonsEcart: ecart };
fs.writeFileSync('site/data/annonces.json', JSON.stringify({ maj: new Date().toISOString(), foyers: cfg.foyers.map(f => f.nom), criteres: cfg.criteres, zone: Z, departements: cfg.departements, resume, sante: Object.values(B.sante), annonces: sortie.map(legere) }));
// Le détail de chaque maison est rangé à part, en 256 petits fichiers : le téléphone ne charge que ce qu'il ouvre.
const R256 = {}; for (const x of sortie) (R256[x.id.slice(0, 2)] ??= {})[x.id] = x;
fs.rmSync('site/data/f', { recursive: true, force: true }); fs.mkdirSync('site/data/f', { recursive: true }); for (const k in R256) fs.writeFileSync(`site/data/f/${k}.json`, JSON.stringify(R256[k]));
console.log(resume);
if (!arg('hors-ligne') || arg('alertes')) await alerter(sortie, B, premier, jour);
sauver();
