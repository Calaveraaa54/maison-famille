// Annonces Leboncoin consultées à la main et notées (donnees/leboncoin-notes.json) : même notation que les autres, puis site/lbc.json. Aucune lecture automatique du site.
// Usage : node moteur/leboncoin.mjs
import fs from 'node:fs'; import { analyser, extraireFaits } from '../site/analyse.mjs'; import { chargerCommunes, chargerVentes, comparables, lire } from './reperes.mjs'; import { deplie } from './releves.mjs';
import { coter, secteurs, ligne } from './cote.mjs';
const cfg = lire('config.json'), N = lire('donnees/leboncoin-notes.json'), com = await chargerCommunes([...new Set([...cfg.departements, ...cfg.departementsVoisins])]), ventes = await chargerVentes(cfg.departements), T = lire('donnees/trajets.json').p, R = lire('donnees/risques.json', {}), Z = lire('donnees/zones.json', {}), plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim(), sect = secteurs(ventes);
const B = lire('donnees/base.json').annonces, TX = lire('prive/textes.json', {}); const cote = coter(Object.values(B).filter(a => !a.retiree && a.insee && TX[a.url] && a.prix <= cfg.criteres.prixMax * 1.03).map(a => { const c = com.parInsee.get(a.insee); return c && ligne({ ...a, texte: TX[a.url] }, c, sect(c)); }).filter(Boolean));
const VI = lire('donnees/villages.json', {});
const nf = n => n.toLocaleString('fr-FR'), out = [], ZF = cfg.zoneFavorite;
for (const x of N.maisons) {
  const c = com.liste.find(c => c.cp.includes(x.cp) && plat(c.nom) === plat(x.c)); if (!c) { console.error('Commune introuvable', x.c, x.cp); process.exit(1); }
  const rel = k => x[k] ? [{ v: x[k], ou: 'fiche' }, { v: x[k], ou: 'texte' }] : [], a = { titre: `Maison ${x.p} pièces ${x.s} m²`, texte: x.x, prix: x.prix, surface: x.s, terrain: x.t, chambres: x.ch, pieces: x.p, dpe: x.dpe, histo: [], annonces: [{ site: 'Leboncoin', texte: x.x, rel: { surface: rel('s'), chambres: rel('ch') } }] };
  const tj = Object.values(T).map(o => o[c.insee]).filter(v => v != null), ctx = { commune: c.nom, population: c.pop, trajets: tj.length === cfg.foyers.length ? tj : undefined, risques: R[c.insee] };
  const p = analyser(a, cfg, ctx); ctx.comparables = comparables(ventes, c, p.faits, i => com.parInsee.get(i)?.nom || ''); const l = ligne({ ...a, surface: x.s, terrain: x.t, chambres: x.ch }, c, sect(c)); if (l) ctx.cote = cote({ ...l, n: p.travaux.niveau, memes: new Set() });
  const r = analyser(a, cfg, ctx), f = r.faits;
  for (const [k, v] of [['surface', x.s], ['terrain', x.t], ['chambres', x.ch]]) if (f[k] !== v) { console.log('  corrigé', x.c, k, f[k], '→', v); f[k] = v; }
  delete f.surfaceHaut; delete f.terrainHaut; delete f.chambresHaut; delete f.principale; if (x.sh) f.surfaceHaut = x.sh; if (x.th) f.terrainHaut = x.th; if (x.chh) f.chambresHaut = x.chh; f.sur = { surface: x.sh ? 'contredit' : 'seul', chambres: x.chh ? 'contredit' : 'seul' }; delete r.chiffres;
  if (x.w) r.betes = [...x.w.map(t => ({ type: 'annonce', grave: 2, titre: t.replace(/\.$/, ''), detail: 'Vu en lisant l\'annonce. À faire préciser.' })), ...(r.betes || [])]; r.betes = (r.betes || []).filter(b => !/courte/.test(b.titre) || x.w?.some(w => w.startsWith(b.titre))); for (const b of r.betes) delete b.preuve;
  if (r.couts?.frais) r.couts.frais = { qui: null, etat: 'compris', preuve: '', particulier: 1 };
  if (r.redhibitoires.length) { console.log('  hors critères :', x.c, r.redhibitoires); continue; } if (x.max && r.note > x.max) { r.note = x.max; r.avis = x.max >= cfg.criteres.seuilPepite ? 'pepite' : x.max >= cfg.criteres.seuilEtudier ? 'etudier' : 'moyenne'; }
  out.push({ id: 'lb-' + x.id, lbc: N.vue, titre: a.titre, commune: c.nom, cp: x.cp, dep: c.dep, lat: c.lat, lon: c.lon, pop: c.pop, zone: c.lat <= ZF.nord && c.lat >= ZF.sud && c.lon >= ZF.ouest && c.lon <= ZF.est, vuN: N.vue, decouverte: N.vue, nouveau: true, histo: [], age: null, trajets: ctx.trajets || null, risques: ctx.risques || null, protege: Z[c.insee] || null, photos: [], village: VI[c.insee] || null, note0: x.x, extrait: x.x, liens: [{ nom: 'Leboncoin', url: 'https://www.leboncoin.fr/ad/ventes_immobilieres/' + x.id, prix: x.prix }], ...r });
}
out.sort((p, q) => q.note - p.note); fs.writeFileSync('site/lbc.json', JSON.stringify({ vue: N.vue, maisons: out }));
console.log(out.map(x => [x.commune, x.couts.prix, x.note, x.avis, x.travaux.nom, x.trajets?.join('/'), x.criteres.map(c => c.etat[0]).join(''), 'nego ' + x.nego?.haut].join(' · ')).join('\n'), '\n', out.length, fs.statSync('site/lbc.json').size);
