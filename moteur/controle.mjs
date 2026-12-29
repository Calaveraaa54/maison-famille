// Dernier contrôle avant publication : chaque erreur déjà rencontrée a ici sa vérification.
// Une fiche fautive est corrigée quand c'est sûr, sinon retirée. Trop de fiches fautives : rien n'est publié.
import { creux, norme, sansAccent } from '../site/analyse.mjs'; import { surfacesDe } from '../site/chiffres.js';
const BAT = /\b(?:granges?|hangars?|etables?|ecuries?|dependances?|bergeries?|gites?|atelier|garage|four a pain|remise|appentis)\b/, SANS = /(?:sans|aucune?|pas de|ni) (?:autre )?(?:dependances?|garage|grange)/, GROS = /(?:tout|entierement|totalement|completement|integralement) (?:a )?(?:renover|restaurer|refaire)|a (?:renover|restaurer|rehabiliter) (?:entierement|totalement|completement|integralement)|ruine|gros oeuvre|renovation (?:complete|totale|integrale|lourde)|gros travaux|a reconstruire|inhabitable|effondre/;
export function controler(L, textes, tableaux = () => []) {
  const J = {}, note = (k, x) => (J[k] ??= []).push(x.id), ids = new Set(), garde = [], photos = new Map();
  for (const x of L) if (x.avis !== 'ecartee') for (const p of new Set(x.photos)) photos.set(p, [...(photos.get(p) || []), x]);
  for (const x of L) {
    const t = norme(textes(x) || ''), C = id => x.criteres.find(c => c.id === id), retirer = k => { note(k, x); return true; };
    if (ids.has(x.id) && retirer('Même identifiant pour deux maisons') || !x.commune && retirer('Commune inconnue') || creux(t) && retirer('Description absente ou de remplissage') || !(x.couts?.prix > 0) && retirer('Prix absent')) continue;
    ids.add(x.id); garde.push(x); if (x.avis === 'ecartee') continue;
    const ph = x.photos.filter(p => { const o = photos.get(p); return o.length < 2 || o.reduce((a, b) => b.liens.length > a.liens.length ? b : a) === x; }); if (ph.length < x.photos.length) { note('Photo partagée avec une autre maison', x); x.photos = ph; delete x.vuPhotos; }
    const d = C('dependance'); if (['non', 'inconnu'].includes(d.etat) && BAT.test(t) && !(d.etat === 'non' && SANS.test(t))) { note('Dépendance citée mais non reconnue', x); d.etat = 'inconnu'; d.detail = `L'annonce parle de « ${t.match(BAT)[0]} » : à regarder sur les photos et à demander.`; }
    if (d.etat === 'oui' && !BAT.test(t) && !/maisons?|habitations?|logements?|batiments?|corps de ferme|porcherie|stabulation|studio|chalet|appartement|maisonnette/.test(t)) { note('Dépendance non retrouvée dans le texte', x); d.etat = 'inconnu'; d.detail = 'À vérifier sur l\'annonce.'; }
    // Surface et chambres : aucun chiffre affiché sans l'endroit où il est écrit, aucun désaccord caché.
    for (const k of x.chiffres ? ['surface', 'chambres'] : []) { const v = x.faits[k], c = x.chiffres[k]; if (v == null) continue;
      if (!c?.preuves?.some(p => Math.abs(p.v - v) < (k === 'surface' ? 3 : .5)) && !c?.principale && !c?.compteesEnTrop) { note(`${k} sans preuve écrite`, x); x.faits[k] = null; if (x.chiffres) delete x.chiffres[k]; continue; }
      if (k === 'surface') { const T = tableaux(x); if (T.length && !c.logements && v > 2.2 * Math.max(...T) && !new RegExp('\\b' + v + '\\b').test(x.titre || '')) { note('surface très loin du tableau du site', x); c.etat = x.faits.sur.surface = 'contredit'; c.v = x.faits.surface = Math.max(...T); c.haut = x.faits.surfaceHaut = v; continue; }
        const dit = surfacesDe(textes(x) || '').filter(y => y.type === 'hab').map(y => y.v); if (dit.length && !c.logements && !dit.some(y => Math.abs(y - v) <= Math.max(2, y * .02)) && c.etat !== 'contredit') { note('surface habitable écrite différente', x); c.etat = x.faits.sur.surface = 'contredit'; const o = [v, ...dit]; c.v = x.faits.surface = Math.min(...o); c.haut = x.faits.surfaceHaut = Math.max(...o); } } }
    if (x.faits.surface && x.faits.chambres && x.faits.surface / x.faits.chambres < 9) note('Trop de chambres pour la surface', x);
    const b = C('budget'); if (b.etat === 'non' && x.couts.prix <= 150000 && !GROS.test(t)) { note('Budget rouge sans raison écrite', x); b.etat = 'partiel'; }
    if (x.faits.chambres && x.faits.pieces && x.faits.chambres > x.faits.pieces + 2) note('Plus de chambres que de pièces', x);
    if (x.travaux.estime != null && x.travaux.niveau === 'inconnu') { note('Travaux chiffrés sans raison', x); x.travaux.estime = null; }
  }
  const retirees = L.length - garde.length, R = Object.fromEntries(Object.entries(J).map(([k, v]) => [k, v.length]));
  return { garde, retirees, detail: R, ids: J, grave: retirees > Math.max(20, L.length * .05) };
}
