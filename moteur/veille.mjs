// Programme principal : node moteur/veille.mjs [--deps=03] [--fiches=400] [--minutes=50] [--hors-ligne] [--source=id]
import fs from 'node:fs'; import { createHash } from 'node:crypto';
import { page, json } from './reseau.mjs'; import { sources } from './sources.mjs';
import { prise, lireListe, lirePlan, lireFiche, decode, trancherPrix } from './lecture.mjs';
import { vraiLieu, chargerCommunes, chargerVentes, comparables, trajets, risques, zones, lire } from './reperes.mjs';
import { dateAnnonce, histoPrix, mesuresDpe, dpeOfficiel, alentours } from './enquete.mjs'; import { analyser, anciennete, sansAccent, extraireFaits, memeTexte, creux, norme } from '../site/analyse.mjs'; import { pasMaison } from '../site/genre.js'; import { honorairesDe } from '../site/frais.js'; import { alerter } from './alertes.mjs'; import * as CIEL from '../site/ciel.js'; import { bilanPhotos } from './photos.mjs'; import { coter, secteurs, ligne } from './cote.mjs'; import { controler } from './controle.mjs'; import { compact, deplie, ficheDe, aGarder } from './releves.mjs';
const arg = (n, d) => process.argv.find(x => x.startsWith(`--${n}=`))?.split('=')[1] ?? (process.argv.includes('--' + n) ? true : d);
const cfg = lire('config.json'), deps = arg('deps', cfg.departements.join(',')).split(','), fin = Date.now() + Math.max(+arg('minutes', 50), arg('deps', '') || arg('source', '') ? 0 : cfg.minutes || 0) * 6e4, maxFiches = +arg('fiches', 3500);
const jour = new Date().toISOString().slice(0, 10), B = lire('donnees/base.json', { annonces: {}, sante: {} }), T = lire('prive/textes.json', {});
const A = B.annonces, premier = !Object.keys(A).length, HORS = cfg.criteres.prixMax * 1.03;
const sauver = () => { fs.mkdirSync('prive', { recursive: true }); fs.writeFileSync('donnees/base.json', JSON.stringify(B)); fs.writeFileSync('prive/textes.json', JSON.stringify(T)); };
const SRC = new Map(sources(cfg.departements).map(s => [s.id, s]));
const com = await chargerCommunes([...new Set([...cfg.departements, ...cfg.departementsVoisins])]);

const LP = 2; // version de la lecture des prix
const parasite = p => /\/Cello\/2272\/.*\.(?:png|webp)$|image_name_(?!910n)/.test(p);
const initiales = new Set(sources(cfg.departements).map(s => s.id).filter(id => !B.sante[id]?.dernierSucces)); // premier passage sur un site : ses annonces ne sont pas « nouvelles »
function noter(url, src, x) {
  let a = A[url]; if (!a) a = A[url] = { url, src: src.id, vu1: jour, vuT: new Date().toISOString().slice(0, 16), histo: [], ...(initiales.has(src.id) ? { init: true } : {}) };
  a.vuN = jour; delete a.retiree; a.absences = 0;
  // Prix vu dans une liste : provisoire. Une fois la fiche lue, il ne sert plus qu'à repérer un changement.
  if (x.prixListe) { if (a.fiche) { if (a.prixListe && a.prixListe !== x.prixListe) { a.refaire = true; if (a.prix === a.prixListe) { a.prix = x.prixListe; a.histo.push([jour, x.prixListe]); } } } else a.prix = x.prixListe; a.prixListe = x.prixListe; }
  if (x.prix && a.histo.at(-1)?.[1] !== x.prix) { if (x.correction) a.histo = [[a.histo[0]?.[0] || jour, x.prix]]; else a.histo.push([jour, x.prix]); } if (x.prix) a.prix = x.prix;
  for (const k of ['titre', 'surface', 'terrain', 'chambres', 'pieces', 'dpe', 'insee', 'maj', 'mise', 'misePar', 'kwh', 'ges', 'passe', 'rel']) if (x[k]) a[k] = x[k];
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
  if (!arg('suite')) await Promise.all([...parHote.values()].map(async g => { for (const s of g) await parcourir(s); })); sauver();
  for (const id in B.sante) if (!sources(cfg.departements).some(s => s.id === id)) delete B.sante[id];

  // Description jamais lue ou photos parasites (logos du site) : la fiche est relue.
  for (const a of Object.values(A)) if (!a.retiree && (a.fiche && creux(T[a.url]) || (a.photos || []).some(parasite)) && (a.essais || 0) < 4) a.refaire = true;
  // Fiches lues avant la lecture complète des galeries (une seule photo gardée) : relues une fois, les maisons déjà retenues d'abord.
  const GAL = /paruvendu|fnaim|iadfrance|century21/, retenues = new Set((lire('site/data/annonces.json')?.annonces || []).filter(x => x.avis !== 'ecartee').flatMap(x => x.liens.map(l => l.url))), fortes = new Set((lire('site/data/annonces.json')?.annonces || []).filter(x => ['pepite', 'etudier'].includes(x.avis)).flatMap(x => x.liens.map(l => l.url)));
  for (const a of Object.values(A)) if (!a.retiree && a.fiche && !a.gal && GAL.test(a.src + a.url) && (a.photos || []).length < 4 && (a.essais || 0) < 4) a.refaire = true;
  // Chiffres jamais relevés endroit par endroit : la fiche est relue, les maisons retenues d'abord.
  for (const a of Object.values(A)) if (!a.retiree && a.fiche && !a.rel && !a.src.startsWith('notaires') && retenues.has(a.url) && (a.essais || 0) < 4) a.refaire = true;
  // Fiches détaillées : seulement les annonces plausibles, jamais relues sans raison.
  // Lecture des prix refaite : toute fiche dont le prix n'est pas confirmé par la liste du site est relue avec les nouvelles règles.
  for (const a of Object.values(A)) if (!a.retiree && a.fiche && !a.src.startsWith('notaires') && (a.essais || 0) < 6 && (a.lp !== LP && a.prix !== a.prixListe || a.douteux && a.douteux !== jour)) a.refaire = true;
  const petite = a => cfg.reve && !a.fiche && (a.surface || +norme(a.liste || '').match(/(\d{2,3}) ?m²/)?.[1] || 999) < 80;
  const plausible = a => !a.retiree && !petite(a) && (!a.prix || a.prix <= HORS) && (!a.insee || !a.src.startsWith('notaires') || deps.includes(a.insee.slice(0, 2)));
  const promet = a => cfg.reve ? (a.terrain >= 1400 ? 2 : a.terrain ? -2 : 0) + (a.chambres >= 4 ? 1 : 0) + (/ferme|longere|grange|dependance/.test(norme(a.liste || '')) ? 1 : 0) : 0;
  // Les maisons à bonne distance des trois foyers sont lues les premières ; celles qu'on sait trop loin ne prennent plus le temps des autres.
  const TJ = lire('donnees/trajets.json', { p: {} }).p, FJ = cfg.foyers.map(h => TJ[h.lat + ',' + h.lon] || {}), route = a => { if (!a.insee) { const s = SRC.get(a.src) || {}, c = com.trouver([a.url.match(s.commune || /$^/)?.[1], a.titre, a.liste], s.dep || '03'); if (!c) return 0; a.insee0 = c.insee; } const v = FJ.map(o => o[a.insee || a.insee0]); return v.every(Boolean) ? (m => m <= cfg.criteres.trajetMax ? 2 : m <= 290 ? 1 : -3)(Math.max(...v)) : 0; }, memoR = new Map(), pres = a => { if (!memoR.has(a)) memoR.set(a, route(a)); return memoR.get(a); };
  const urls = Object.values(A).filter(a => plausible(a) && (!a.fiche || a.refaire || !T[a.url] || (Date.parse(jour) - Date.parse(a.fiche)) / 864e5 >= (SRC.get(a.src)?.prixListe === false ? 2 : fortes.has(a.url) ? 1 : retenues.has(a.url) ? 3 : 21))).filter(a => !arg('retenues') || a.refaire && retenues.has(a.url)).sort((a, b) => (cfg.reve ? 0 : pres(b) - pres(a)) || (retenues.has(b.url) && !!b.refaire) - (retenues.has(a.url) && !!a.refaire) || promet(b) - promet(a) || (a.essais || 0) - (b.essais || 0) || !!T[a.url] - !!T[b.url] || (a.fiche || '').localeCompare(b.fiche || '')).slice(0, maxFiches);
  const g = Map.groupBy(urls, a => new URL(a.url).host); console.log('Fiches à lire :', urls.length, [...g].map(([h, l]) => h + ' ' + l.length).join(', '));
  let lues = 0, err = 0, vendues = 0; const ecarts = {}; const bloque = new Set();
  await Promise.all([...g].map(async ([h, l]) => { for (const a of l) { if (Date.now() > fin || bloque.has(h)) break; try {
    if (a.src.startsWith('notaires')) {
      const id = a.url.match(/(\d+)$/)?.[1], r = await page(`https://www.immobilier.notaires.fr/pub-services/inotr-www-annonces/v1/annonces/${id}`, 1500); if (r.statut === 404) { a.retiree = jour; continue; } if (r.statut !== 200) throw new Error('HTTP ' + r.statut);
      const j = JSON.parse(r.texte), desc = [], photos = []; let dpe = null;
      const voir = o => { for (const [k, v] of Object.entries(o || {})) { if (v && typeof v === 'object') { if (k === 'vga' && v.url) photos.push(v.url); else voir(v); } else if (/^desc/i.test(k) && typeof v === 'string') desc.push(v); else if (/(?:classe|lettre|etiquette).*(?:energ|dpe|conso)|^dpe$|(?:energ|conso).*classe/i.test(k) && /^[A-G]$/.test(v)) dpe ??= v; } }; voir(j);
      noter(a.url, { id: a.src }, { prix: a.prix, texte: desc.sort((x, y) => y.length - x.length)[0]?.slice(0, 5000), photos: photos.slice(0, 14), dpe }); a.fiche = jour; lues++; continue;
    }
    const r = await page(a.url, 1500); if (r.statut === 404 || r.statut === 410) { a.retiree = jour; continue; } if (r.statut !== 200) throw new Error('HTTP ' + r.statut);
    const f = lireFiche(r.texte, r.url); if (f.retiree) { a.retiree = jour; continue; }
    const src = a.src, s = SRC.get(src) || {}, tp = trancherPrix({ ...f, liste: s.prixListe === false ? null : a.prixListe }), p = tp.prix; if (tp.sur) delete a.douteux; else a.douteux = jour; const correction = a.lp !== LP && a.prix && a.prix !== p; a.lp = LP;
    if (a.prix && Math.abs(a.prix - p) > 1) ecarts[src] = (ecarts[src] || 0) + 1;
    const x0 = {}; const slug = s.commune && a.url.match(s.commune)?.[1]; const c = com.trouver([f.cp && !slug ? f.cp + ' ' + f.titre : null, slug, a.url, f.titre, f.titrePage, a.liste, f.texte.slice(0, 300)], s.dep || '03'); if (c) a.insee = c.insee;
    const dt = dateAnnonce(r.texte, r.url), hp = histoPrix(r.texte), md = mesuresDpe(r.texte, f.page || f.texte); if (hp.length > 1 && hp.at(-1)[1] === p) x0.passe = hp; if (dt) { x0.mise = a.mise && a.mise < dt.date ? a.mise : dt.date; x0.misePar = dt.preuve; } if (md) { x0.kwh = md.kwh; x0.ges = md.ges; }
    noter(a.url, { id: a.src }, { ...x0, correction, prix: p, titre: src.startsWith('notaires') ? a.titre : s.titreListe ? (a.liste || f.titre).slice(0, 90) : f.titre, texte: f.texte, fiche: true, photos: f.photos.length ? f.photos : a.photos, dpe: f.dpe, ...f.faits, rel: compact(f.rel), ...(ficheDe(f.rel, 'surface') ? { surface: ficheDe(f.rel, 'surface') } : {}), ...(ficheDe(f.rel, 'chambres') ? { chambres: ficheDe(f.rel, 'chambres') } : {}), prix: p, ...(src.startsWith('notaires') ? { surface: a.surface, terrain: a.terrain } : {}) }); a.fiche = jour; const pr = prise(r.texte); if (pr) { if (!a.prise) vendues++; a.prise ??= jour; a.priseMot = pr; } else delete a.prise; a.gal = 1; delete a.refaire; if (++lues % 100 === 0) { console.log('  fiches lues', lues); sauver(); }
  } catch (e) { err++; a.essais = (a.essais || 0) + 1; if (e.code === 'REFUS') bloque.add(h); } } }));
  if (Object.keys(ecarts).length) console.log('Prix de liste corrigés par la fiche :', ecarts);
  console.log(`Fiches lues ${lues}, erreurs ${err}, vendues ou sous compromis repérées ${vendues}`, [...bloque].join(' ')); sauver();
}

// Analyse, dédoublonnage et publication
{ let n = 0, hors = 0; for (const a of Object.values(A)) { if (!a.insee) continue; const v = vraiLieu(a.titre, a.insee, com); if (v !== a.insee) { a.insee = v; v ? n++ : hors++; } } console.log(`Lieux corrigés d'après le titre : ${n}, hors secteur : ${hors}`); }
// Jamais un prix douteux à l'écran : non confirmé, la maison attend la prochaine lecture. En désaccord avec la liste du site et pas encore relue : la liste fait foi.
let corriges = 0; for (const a of Object.values(A)) if (!a.retiree && a.lp !== LP && a.prixListe && a.prix && a.prix !== a.prixListe && SRC.get(a.src)?.prixListe !== false) { a.prix = a.prixListe; a.histo = [[a.histo[0]?.[0] || jour, a.prixListe]]; corriges++; }
console.log('Prix remis sur celui de la liste :', corriges, ', douteux non montrés :', Object.values(A).filter(a => !a.retiree && a.douteux).length);
const vivantes = Object.values(A).filter(a => !a.retiree && !a.douteux && !creux(T[a.url]) && a.prix && a.prix <= HORS && a.insee && T[a.url] && com.parInsee.has(a.insee) && cfg.departements.includes(a.insee.slice(0, 2))); // commune fusionnée ou inconnue : jamais devinée
const ventes = await chargerVentes(cfg.departements), tr = await trajets(com, cfg.foyers, new Set(vivantes.map(a => a.insee)), 1), S = new Map(sources(cfg.departements).map(s => [s.id, s]));
const pre = vivantes.map(a => { const f = extraireFaits('', T[a.url]); return { a: { ...a, texte: T[a.url], ...(a.surface && a.surface === a.terrain ? { surface: f.surface || null } : {}), ...(f.enSus?.includes(a.terrain) ? { terrain: f.terrain || null } : {}) } }; });
let ciels = 0, enquetes = 0, trouves = 0, ratees = 0; const groupes = []; const idx = new Map();
// Même maison : même commune et chiffres voisins, ou mêmes surface et terrain au mètre près (les portails changent parfois la commune, les agences le prix).
const ecartOk = (x, y, abs, rel) => x && y ? Math.abs(x - y) <= Math.max(abs, y * rel) : null, idx2 = new Map();
const pareil = (a, b) => { const s = ecartOk(a.surface, b.surface, 3, 0), t = ecartOk(a.terrain, b.terrain, 10, .1), p = Math.abs(a.prix - b.prix) / b.prix; if (p <= .2 && a.surface && a.surface === b.surface && a.terrain > 300 && a.terrain === b.terrain) return true;
  return memeTexte(a.texte, b.texte) && p <= .1 || p <= .01 && ecartOk(a.surface, b.surface, 3, .08) && ecartOk(a.terrain, b.terrain, 10, .05) || a.prix === b.prix && (ecartOk(a.surface, b.surface, 3, .2) && ecartOk(a.terrain, b.terrain, 10, .25) || ecartOk(a.surface, b.surface, 3, .3) && ecartOk(a.terrain, b.terrain, 10, .02) && a.terrain > 1000) && Math.abs((a.chambres || 0) - (b.chambres || 0)) <= 1 || p <= .04 && (s === true && t !== false && Math.abs((a.chambres || b.chambres || 0) - (b.chambres || a.chambres || 0)) <= 1 || t === true && s !== false && a.surface && b.surface || sansAccent(a.texte).slice(0, 160) === sansAccent(b.texte).slice(0, 160) && a.texte.length > 160); };
const idxPrix = new Map(); // même prix et même texte dans deux communes : même maison
for (const x of pre.sort((p, q) => q.a.texte.length - p.a.texte.length)) { const a = x.a, k2 = a.surface && a.terrain > 300 && [a.prix, a.surface, a.terrain].join('|'), g = (idx.get(a.insee) || []).find(g => g.some(y => pareil(a, y.a))) || (k2 && idx2.get(k2)) || (idxPrix.get(a.prix) || []).find(g => ecartOk(a.surface, g[0].a.surface, 3, 0) !== false && memeTexte(a.texte, g[0].a.texte)); if (g) g.push(x); else { const n = [x]; groupes.push(n); idx.set(a.insee, [...(idx.get(a.insee) || []), n]); idxPrix.set(a.prix, [...(idxPrix.get(a.prix) || []), n]); if (k2) idx2.set(k2, n); } }
// Une maison sous offre, sous compromis ou vendue sur un seul site l'est partout, même si un autre site la montre encore : tout le groupe est retiré.
const prisesU = new Set(); for (let k = groupes.length - 1; k >= 0; k--) if (groupes[k].some(y => A[y.a.url]?.prise)) { for (const y of groupes[k]) prisesU.add(y.a.url); groupes.splice(k, 1); }
let nonM = 0; for (let k = groupes.length - 1; k >= 0; k--) if (groupes[k].some(y => pasMaison({ titre: y.a.titre || y.a.liste, urls: [y.a.url], texte: T[y.a.url]?.t || T[y.a.url] || y.a.liste || '' }))) { for (const y of groupes[k]) prisesU.add(y.a.url); groupes.splice(k, 1); nonM++; } console.log('Commerces, locaux et immeubles retirés :', nonM);
for (const a of Object.values(A)) if (a.prise && !a.retiree) prisesU.add(a.url); fs.writeFileSync('site/data/prises.json', JSON.stringify({ maj: new Date().toISOString(), urls: [...prisesU] })); console.log('Annonces de maisons déjà prises, retirées :', prisesU.size);
// Communes différentes pour la même maison : la plus petite est la vraie, la grande sert de repère aux portails.
for (const g of groupes) { const pop = x => com.parInsee.get(x.a.insee)?.pop ?? 1e9, v = g.reduce((p, q) => pop(q) < pop(p) ? q : p); if (v.a.insee !== g[0].a.insee) g[0].a.insee = v.a.insee; }
// Une photo vue sur trois maisons ou plus est un logo ou une publicité, jamais la maison.
const freq = new Map(); for (const g of groupes) for (const k of new Set(g.flatMap(y => (y.a.photos || []).map(p => p)))) freq.set(k, (freq.get(k) || 0) + 1);
const photosDe = a => { const vu = new Set(); return (a.photos || []).filter(p => { const k = p.match(/[?&]name=([^&]+)/)?.[1] || p.split('?')[0]; return !parasite(p) && freq.get(p) < 3 && !vu.has(k) && vu.add(k); }); };
// Une maison déjà montrée à la famille reste consultable tant que son annonce existe, avec la raison de son classement.
B.montrees ??= Object.fromEntries((lire('site/data/annonces.json')?.annonces || []).filter(x => x.avis !== 'ecartee').map(x => [x.id, 1]));
// Un identifiant = une seule maison : il reste au groupe qui contient l'annonce d'origine, les autres en reçoivent un neuf.
const sha = u => createHash('sha1').update(u).digest('hex').slice(0, 12), pris = new Set(), idDe = new Map();
for (const [g, o] of groupes.map(g => [g, g.some(y => sha(y.a.url) === A[y.a.url].id)]).sort((x, y) => y[1] - x[1])) { const c = [...g.map(y => A[y.a.url]).filter(a => a.id && g.some(z => sha(z.a.url) === a.id)).map(a => a.id), ...g.map(y => A[y.a.url].id).filter(Boolean), ...g.map(y => sha(y.a.url))], id0 = c.find(i => !pris.has(i) && B.montrees[i]) ?? c.find(i => !pris.has(i)); pris.add(id0); idDe.set(g, id0); }
// Chiffres différents selon les sites : le texte de l'annonce tranche, puis la majorité ; le portail LeSiteImmo compte moins.
const accord = (g, k) => { const L = g.map(y => ({ v: y.a[k], f: k === 'terrain' || k === 'surface' || k === 'chambres' ? extraireFaits('', y.a.texte)[k] : null, niv: extraireFaits('', y.a.texte).parNiveau, faible: y.a.src.includes('lesiteimmo') })).filter(x => x.v), S = new Map(); for (const x of L) S.set(x.v, (S.get(x.v) || 0) + (x.faible ? .5 : 1) + (g.some(y => new RegExp('\\b' + x.v + (k === 'chambres' ? ' chambres' : ' ?m²')).test(norme(y.a.titre + ' . ' + y.a.texte))) ? 2 : 0)); const double = g.some(y => /(?:deux|2) (?:maisons|logements|habitations)|(?:seconde|deuxieme|2eme) (?:maison|habitation)|appartement independant|deux parties/.test(norme(y.a.texte))); if (double && S.size) { const v = Math.max(...S.keys()); return { v, autres: [] }; }
  for (const v of new Set(L.filter(x => k !== 'chambres' || x.niv).map(x => x.f).filter(Boolean))) S.set(v, (S.get(v) || 0) + 1.5 * new Set(g.filter(y => extraireFaits('', y.a.texte)[k] === v).map(y => sansAccent(y.a.texte).slice(60, 140))).size); const o = [...S].sort((x, y) => y[1] - x[1]); return { v: o[0]?.[0] ?? null, autres: o.slice(1).map(x => x[0]).filter(v => k === 'chambres' ? v !== o[0][0] : Math.abs(v - o[0][0]) > Math.max(5, o[0][0] * .1)) }; };
const PH = { ...lire('donnees/photos.json', {}) }; for (const [k, v] of Object.entries(lire('donnees/photos-relues.json', {}))) PH[k] = { ...PH[k], ...v }; // une photo relue par une personne l'emporte sur le modèle
const sect = secteurs(ventes), LC = groupes.map(g => { const a = g[0].a, c = com.parInsee.get(a.insee); return ligne(a, c, sect(c)); }).filter(Boolean), cote = coter(LC); console.log('Cote calculée sur', LC.length, 'maisons');
const ZP = await zones(new Set(groupes.map(g => g[0].a.insee)), arg('hors-ligne') ? 0 : 9e5), finE = Math.max(fin, Date.now()) + 35 * 6e4;
const R = await risques(new Set(groupes.map(g => g[0].a.insee))), Z = cfg.zoneFavorite, sortie = [], ecart = {};
for (const g of groupes) {
  const a = g[0].a, c = com.parInsee.get(a.insee), m = { ...a }; for (const y of g.slice(1)) for (const k of ['pieces', 'dpe']) if (!m[k] && y.a[k]) m[k] = y.a[k];
  // Surface et chambres : décidées à partir de tous les relevés de toutes les annonces de cette maison.
  m.annonces = g.map(y => ({ site: S.get(y.a.src)?.nom || y.a.src, texte: y.a.texte, rel: y.a.rel ? deplie(y.a.rel) : { surface: y.a.surface ? [{ v: y.a.surface, ou: 'fiche' }] : [], chambres: y.a.chambres ? [{ v: y.a.chambres, ou: 'fiche' }] : [] } }));
  for (const k of ['terrain']) { const c = accord(g, k); m[k] = c.v; if (c.autres.length) (m.divers ??= {})[k] = [c.v, ...c.autres].slice(0, 3); }
  { const V = g.filter(y => A[y.a.url].terrain).map(y => [y.a.src.includes('lesiteimmo'), A[y.a.url].terrain]), F = V.filter(x => !x[0]); m.terrains = (F.length ? F : V).map(x => x[1]); m.surfaces = [...new Set(g.map(y => A[y.a.url].surface).filter(Boolean))]; } // ce que disent les tableaux des sites, pour repérer les désaccords
  // Plusieurs agences décrivent parfois la même maison : on lit tous les textes réellement différents.
  const tx = []; for (const y of g) if (!tx.some(z => sansAccent(z).replace(/\W/g, '').includes(sansAccent(y.a.texte).replace(/\W/g, '').slice(40, 120)))) tx.push(y.a.texte); m.texte = tx.slice(0, 4).join(' . ');
  m.photos = g.map(y => photosDe(y.a)).sort((p, q) => q.length - p.length)[0];
  m.prix = Math.min(...g.map(y => y.a.prix)); const pv = [...new Set(g.map(y => y.a.prix))].sort((p, q) => p - q); if (pv.at(-1) > pv[0] * 1.01) m.prixVus = [pv[0], pv.at(-1)]; const vu1 = g.map(y => y.a.mise && y.a.mise < y.a.vu1 ? y.a.mise : y.a.vu1).sort()[0], datee = g.map(y => y.a).filter(y => y.mise).sort((p, q) => p.mise.localeCompare(q.mise))[0];
  { const y = g.map(y => y.a).filter(y => y.prix === m.prix).map(y => honorairesDe(y.texte, y.prix)), o = ['ensus', 'compris', 'apreciser']; m.frais = o.map(e => y.find(f => f.etat === e && f.montant) || y.find(f => f.etat === e)).find(Boolean) || { qui: null, etat: 'inconnu', preuve: '' }; } // l'annonce au prix retenu fait foi
  const vp = bilanPhotos(m.photos = m.photos.slice(0, 14), PH); if (vp) m.vuPhotos = vp;
  for (const k of ['kwh', 'ges']) if (m[k] == null) m[k] = g.map(y => y.a[k]).find(v => v != null); const src0 = A[a.url]; m.officiel = src0.officiel; m.alentours = src0.alentours;
  const passe = g.map(y => y.a.passe || []).sort((p, q) => q.length - p.length)[0], rel = g.map(y => y.a.histo).sort((p, q) => q.length - p.length)[0], histo = passe.length ? [...passe, ...rel.filter(x => x[0] > passe.at(-1)[0] && x[1] !== passe.at(-1)[1])] : rel, ctx = { commune: c.nom, population: c.pop, trajets: tr[a.insee], risques: R[a.insee], dateSure: !!datee, joursEnLigne: Math.round((Date.parse(jour) - Date.parse(vu1)) / 864e5) };
  const pr = analyser({ ...m, histo }, cfg, ctx); ctx.comparables = comparables(ventes, c, pr.faits, x => com.parInsee.get(x)?.nom || ''); { const l = ligne({ ...m, surface: pr.faits.principale || pr.faits.surface, terrain: pr.faits.terrain, chambres: pr.faits.chambres, dpe: pr.faits.dpe }, c, sect(c)); if (l && !pr.faits.principale) ctx.cote = cote({ ...l, n: pr.travaux.niveau, memes: new Set(g.map(y => y.a.url)) }); } const r = analyser({ ...m, histo }, cfg, ctx);
  if (r.avis === 'ecartee') { for (const k of r.redhibitoires) { const n = k.replace(/ \(.*/, ''); ecart[n] = (ecart[n] || 0) + 1; } }
  if (r.avis !== 'ecartee' && m.kwh && m.officiel === undefined && enquetes < 700 && Date.now() < finE && !arg('hors-ligne')) { enquetes++;
    try { m.officiel = src0.officiel = await dpeOfficiel({ ...m, insee: a.insee, surface: pr.faits.surface }); if (m.officiel?.xy) m.alentours = src0.alentours = await alentours(m.officiel.xy); if (m.officiel?.trouve) { trouves++; Object.assign(r, analyser({ ...m, histo }, cfg, ctx)); } } catch { ratees++; } }
  // Vue du ciel : seulement des mesures (voisin, mitoyenneté, terrain retrouvé ou non). La position n'est jamais écrite.
  if (r.avis !== 'ecartee' && m.officiel?.trouve && m.officiel.num) { const cle = m.officiel.num + '|' + (pr.faits.terrain || 0); if (src0.ciel?.cle !== cle && ciels < 260 && Date.now() < finE && !arg('hors-ligne')) { ciels++; try { const p = await CIEL.registre(m.officiel.num); if (p) { const e = CIEL.etudier(await CIEL.autour(p.la, p.lo), { terrain: pr.faits.terrain }); src0.ciel = { cle, s: e.concorde ? 1 : 0, v: e.voisins[0] ? Math.round(e.voisins[0].d) : null, n: e.n100, c: e.concorde ? e.colle : null, m2: e.m2 }; } else src0.ciel = { cle, s: 0 }; } catch { ciels += 5; } await new Promise(z => setTimeout(z, 200)); } if (src0.ciel?.cle === cle && src0.ciel.s) m.ciel = { ...src0.ciel, cle: undefined }; }
  const zone = c.lat <= Z.nord && c.lat >= Z.sud && c.lon >= Z.ouest && c.lon <= Z.est;
  const id = idDe.get(g); if (!aGarder(r, id, B.montrees)) continue; const anc = [...new Set(g.flatMap(y => [sha(y.a.url), A[y.a.url].id, ...(A[y.a.url].anc || [])]))].filter(z => z && z !== id && B.montrees[z] && !pris.has(z)); for (const y of g) { const z = A[y.a.url]; if (z.id && z.id !== id) z.anc = [...new Set([...(z.anc || []), z.id])]; z.id = id; }
  sortie.push({ id, anc: anc.length ? anc : undefined, titre: m.titre, commune: c.nom, cp: c.cp[0], dep: c.dep, lat: c.lat, lon: c.lon, pop: c.pop, zone, vu1, vuN: g.map(y => y.a.vuN).sort().at(-1), decouverte: g.map(y => y.a.vuT || y.a.vu1).sort()[0], nouveau: !g.some(y => y.a.init) && g.every(y => (Date.parse(jour) - Date.parse(y.a.vu1)) / 864e5 <= 2), histo, age: anciennete(ctx.joursEnLigne, vu1, datee ? datee.misePar : 'première fois vue par le robot'), officiel: m.officiel?.trouve ? { ...m.officiel, xy: undefined } : null, alentours: m.alentours || null, ciel: m.ciel || undefined, kwh: m.kwh || null, ges: m.ges ?? null, trajets: ctx.trajets || null, risques: R[a.insee] || [], protege: ZP[a.insee] || null, photos: m.photos, vuPhotos: m.vuPhotos, extrait: tx[0].replace(/\s+/g, ' ').slice(0, 280), liens: [...g].sort((p, q) => /paruvendu|lesiteimmo|fnaim/.test(p.a.src) - /paruvendu|lesiteimmo|fnaim/.test(q.a.src)).map(y => ({ nom: S.get(y.a.src)?.nom || y.a.src, url: y.a.url, prix: y.a.prix })), ...r });
}
// Texte momentanément absent (mémoire du robot vidée) : on garde l'analyse précédente tant que l'annonce est en ligne.
const deja = new Set(sortie.flatMap(x => x.liens.map(l => l.url))), dejaId = new Set(sortie.map(x => x.id)); let gardees = 0;
const anciennes = fs.existsSync('site/data/f') ? fs.readdirSync('site/data/f').flatMap(f => Object.values(lire('site/data/f/' + f, {}))) : [];
for (const x of anciennes) if (!x.liens.some(l => prisesU.has(l.url)) && !x.liens.some(l => deja.has(l.url)) && x.liens.some(l => A[l.url] && !A[l.url].retiree && !A[l.url].douteux && (!T[l.url] || B.montrees[x.id])) && !dejaId.has(x.id)) { const i = com.liste.find(c => c.nom === x.commune && c.dep === x.dep)?.insee; if (x.liens.some(l => A[l.url]?.prix && A[l.url].prix !== l.prix)) continue; sortie.push({ ...x, nouveau: false, trajets: tr[i] || (x.trajets?.length === cfg.foyers.length ? x.trajets : null) }); dejaId.add(x.id); gardees++; }
if (gardees) console.log('Analyses précédentes gardées :', gardees);
const ctl = controler(sortie, x => x.liens.map(l => T[l.url] || '').sort((p, q) => q.length - p.length)[0] || x.extrait, x => x.liens.map(l => A[l.url]?.surface).filter(Boolean)); console.log('Contrôle avant publication :', JSON.stringify(ctl.detail), 'retirées', ctl.retirees);
if (ctl.grave) { console.error('ARRÊT : trop de fiches fautives, le site garde les données précédentes.'); process.exit(1); } sortie.splice(0, sortie.length, ...ctl.garde);
// Mots cherchables sur le téléphone : ce que le texte complet cite vraiment, sans envoyer tout le texte.
// « À 5 minutes de la piscine », « sans garage », « étang communal » : le mot est écrit, mais la maison ne l'a pas. Ces passages ne comptent pas.
const aElle = t => t.replace(/(?:sans|pas de|aucune?|ni) (?:\w+ ){0,1}(?:garage|cave|terrasse|jardin|piscine|dependances?|grange|veranda|balcon|cheminee|grenier)\b/g, ' ').replace(/(?:a |environ )?\d+ ?(?:km|min(?:utes?)?|metres?|m)\b (?:\w+ ){0,3}(?:de |du |des |d'|a )(?:[a-z' ]{0,40}?)(?:piscine|etang|riviere|foret|ecole|gare|lac|moulin|chateau)s?\b/g, ' ').replace(/(?:piscine|etang|plan d'eau|foret|ecole)s? (?:municipale?|communale?|publique?|intercommunale?|a \d+ ?(?:km|min))\b[^.,;]{0,12}/g, ' ').replace(/(?:proche?s?|pres|proximite|non loin) (?:de |du |des |d'|immediate )?[^.,;]{0,45}\b(?:piscine|etang|riviere|foret|ecole|gare|lac)s?\b/g, ' ');
const LEX = ['grange', 'etang', 'mare', 'puits', 'piscine', 'cave', 'garage', 'veranda', 'cheminee', 'poele', 'four a pain', 'combles', 'grenier', 'verger', 'potager', 'source', 'ruisseau', 'riviere', 'bois', 'foret', 'moulin', 'ferme', 'fermette', 'longere', 'corps de ferme', 'pavillon', 'chateau', 'chalet', 'hangar', 'atelier', 'ecurie', 'box', 'pigeonnier', 'dependance', 'gite', 'terrasse', 'balcon', 'hameau', 'isolee', 'calme', 'campagne', 'plain pied', 'pierre', 'tomettes', 'parquet', 'poutres', 'fibre', 'panneaux solaires', 'pompe a chaleur', 'fioul', 'gaz', 'granules', 'tout a l egout', 'fosse septique', 'locataire', 'viager', 'vue', 'pres', 'chevaux', 'sous sol', 'appentis', 'serre', 'chapelle', 'ecole', 'gare', 'renovee', 'a renover', 'a restaurer', 'cloture'], motsDe = x => { const t = ' ' + aElle(norme(x.liens.map(l => T[l.url] || '').join(' . '))).replace(/[^a-z0-9]+/g, ' ') + ' '; return LEX.filter(m => t.includes(' ' + m + ' ') || t.includes(' ' + m + 's ')).join(' '); };
fs.writeFileSync('site/data/communes.json', JSON.stringify(com.liste.map(c => [c.nom, c.cp[0], +c.lat.toFixed(3), +c.lon.toFixed(3), c.pop || 0])));
const legere = x => ({ ciel: x.ciel && { ...x.ciel, cle: undefined }, id: x.id, anc: x.anc, commune: x.commune, cp: x.cp, dep: x.dep, lat: x.lat, lon: x.lon, zone: x.zone, vu1: x.vu1, decouverte: x.decouverte, nouveau: x.nouveau, photos: x.photos.slice(0, ['pepite', 'etudier'].includes(x.avis) ? 5 : 1), route: x.vuPhotos?.route ? 1 : undefined, liens: x.liens.map(l => ({ url: l.url })), faits: x.faits, note: x.note, avis: x.avis, redhibitoires: x.redhibitoires, criteres: x.criteres.map(c => ({ id: c.id, etat: c.etat, ...(['pepite', 'etudier'].includes(x.avis) ? { val: Math.round(c.val * 100) / 100 } : {}) })), travaux: { niveau: x.travaux.niveau, nom: x.travaux.nom, bas: x.travaux.bas, haut: x.travaux.haut }, couts: x.couts && { prix: x.couts.prix, agence: x.couts.agence, frais: x.couts.frais?.etat === 'ensus' ? 1 : undefined }, nego: x.nego && { haut: x.nego.haut }, age: x.age, histo: x.histo.length > 1 ? [x.histo[0], x.histo.at(-1)] : [], trajets: x.trajets, extrait: x.extrait.slice(0, 110), mots: x.avis === 'ecartee' ? undefined : motsDe(x), titre: x.titre.slice(0, 80), leger: 1 });
sortie.sort((p, q) => (p.avis === 'ecartee') - (q.avis === 'ecartee') || q.note - p.note);
if (!sortie.length) { console.error('ARRÊT : aucune annonce à publier, le site garde les données précédentes.'); process.exit(1); }
console.log(`Registre officiel des DPE : ${enquetes} recherches, ${trouves} maisons identifiées, ${ratees} échecs`);
const N = k => sortie.filter(x => x.avis === k).length, resume = { suivies: Object.values(A).filter(a => !a.retiree).length, analysees: vivantes.length, uniques: groupes.length, pepites: N('pepite'), etudier: N('etudier'), moyennes: N('moyenne'), raisonsEcart: ecart, controle: { verifiees: sortie.length, corrigees: Object.values(ctl.detail).reduce((p, q) => p + q, 0), retirees: ctl.retirees }, photosVues: sortie.reduce((p, x) => p + (x.vuPhotos?.n || 0), 0) };
fs.writeFileSync('site/data/annonces.json', JSON.stringify({ maj: new Date().toISOString(), foyers: cfg.foyers.map(f => f.nom), criteres: cfg.criteres, zone: Z, departements: cfg.departements, resume, sante: Object.values(B.sante), annonces: sortie.map(legere) }));
// Le détail de chaque maison est rangé à part, en 256 petits fichiers : le téléphone ne charge que ce qu'il ouvre.
const R256 = {}; for (const x of sortie) (R256[x.id.slice(0, 2)] ??= {})[x.id] = x;
fs.rmSync('site/data/f', { recursive: true, force: true }); fs.mkdirSync('site/data/f', { recursive: true }); for (const k in R256) fs.writeFileSync(`site/data/f/${k}.json`, JSON.stringify(R256[k]));
console.log(resume); for (const x of sortie) if (x.avis !== 'ecartee') B.montrees[x.id] = 1; const ids1 = new Set(sortie.map(x => x.id)); for (const id in B.montrees) if (!ids1.has(id) && !Object.values(A).some(a => a.id === id && !a.retiree)) delete B.montrees[id];
// Ce que le téléphone lit quand il est réveillé : les maisons vraiment nouvelles et les baisses, pour nos critères seulement.
const DF = 'site/data/dernieres.json', bonnes = new Map(sortie.filter(x => ['pepite', 'etudier'].includes(x.avis) && x.couts).map(x => [x.id, x])), elargi = B.route !== cfg.criteres.trajetMax, debut = !B.publies || elargi, t0 = Date.now(), carte = (x, plus) => ({ id: x.id, t: t0, commune: x.commune, prix: x.couts.prix, surface: x.faits.surface || null, terrain: x.faits.terrain || null, note: x.note, photo: x.photos[0], ...plus });
const der = lire(DF, { maisons: [] }).maisons.filter(m => bonnes.has(m.id) && t0 - m.t < 7 * 864e5).map(m => ({ ...m, note: bonnes.get(m.id).note, prix: bonnes.get(m.id).couts.prix }));
B.publies ??= {}; for (const [id, x] of bonnes) { const p = B.publies[id], n = x.couts.prix; if (p == null) { if (!debut && x.nouveau) der.push(carte(x)); } else if (n < p - 400) { const i = der.findIndex(m => m.id === id); if (i >= 0) der.splice(i, 1); der.push(carte(x, { baisse: p - n })); } B.publies[id] = n; }
fs.writeFileSync(DF, JSON.stringify({ maj: t0, maisons: der.sort((p, q) => q.t - p.t).slice(0, 40) })); console.log('À annoncer :', der.filter(m => m.t === t0).length);
if (!arg('hors-ligne') || arg('alertes')) await alerter(sortie, B, premier, jour, elargi);
B.route = cfg.criteres.trajetMax;
sauver();
