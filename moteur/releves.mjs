// Relève surface, chambres, terrain et pièces dans une page d'annonce : données cachées, titre, tableau, liste des pièces, description.
import { decode } from './lecture.mjs'; import { plat } from '../site/chiffres.js';
const FIN = /^(?:biens? similaires|annonces? similaires|ces biens pourraient|.{0,40}pourraient vous (?:plaire|interesser)|voir l'annonce|voir toutes les annonces|d'autres (?:biens|annonces)|autres annonces|les annonces|nos (?:autres )?biens|vous aimerez|continuez votre projet|a proximite|annonces? (?:proches|recentes)|a propos du prix|envoyer un message a|biens? a proximite|dans le meme secteur|votre recherche|consultez aussi|visitez aussi|a voir aussi|selection)/;
const net = h => h.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|noscript|template|select|head|form)\b[\s\S]*?<\/\1>/gi, '\u0001').replace(/<sup>\s*2\s*<\/sup>/gi, '²');
export function morceaux(html, h1) { // la page découpée en petits textes, du titre jusqu'aux annonces voisines
  const c = net(html), i = c.search(/<h1\b/i), T = c.slice(Math.max(0, i - 200)).split(/<[^>]+>|\u0001/).map(x => decode(x).replace(/[\s\u00a0\u202f]+/g, ' ').trim()).filter(Boolean); let n = 0;
  for (const x of T) { if (n > 12 && x.length < 90 && FIN.test(plat(x))) break; n++; } return T.slice(0, n);
}
const n0 = x => Math.round(parseFloat(String(x).replace(',', '.')));
export function relever(html, url, texte = '') {
  const R = { surface: [], chambres: [], terrain: [], pieces: [] }, add = (k, v, ou, ph) => { v = +v; if (!v || k === 'surface' && (v < 20 || v > 1200) || k === 'chambres' && v > 20 || k === 'pieces' && v > 40 || k === 'terrain' && (v < 30 || v > 9e5)) return; if (!R[k].some(x => x.v === v && x.ou === ou)) R[k].push({ v, ou, ph: ph.slice(0, 130) }); };
  // 1. Données structurées de l'annonce elle-même : la première seulement, les suivantes sont des voisines.
  for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) { const j = m[1], f = (re, k) => { const x = j.match(re); if (x && !R[k].some(y => y.ou === 'donnees')) add(k, n0(x[1]), 'donnees', ''); }; f(/"floorSize"\s*:\s*\{[^}]*?"value"\s*:\s*"?([\d.,]+)/, 'surface'); f(/"numberOfBedrooms"\s*:\s*"?(\d+)/, 'chambres'); f(/"numberOfRooms"\s*:\s*"?(\d+)/, 'pieces'); }
  const T = morceaux(html), titre = decode(html.match(/<title[^>]*>([^<]*)/i)?.[1] || ''), h1 = T.slice(0, 6).join(' ');
  // 2. Titre
  for (const x of [titre, h1.slice(0, 220)]) { const t = plat(x), s = t.match(/(\d{2,4}(?:[.,]\d{1,2})?) ?m²(?! ?(?:de )?terrain)/), c = t.match(/\b(\d{1,2}) chambres?\b/), p = t.match(/\b(\d{1,2}) ?(?:pieces?|p\.|pcs)/); if (s) add('surface', n0(s[1]), 'titre', x.replace(/\s+/g, ' ').trim()); if (c) add('chambres', c[1], 'titre', x.trim()); if (p) add('pieces', p[1], 'titre', x.trim()); }
  // 3. Tableau de détails : « Surface habitable : 86 m² », « Chambres | : | 4 », « 3 chambres »
  const ta = T.map(plat); let ch = 0, premier = true;
  for (let i = 0; i < ta.length; i++) {
    if (ta[i].length > 60) continue; const suite = [ta[i], ta[i + 1], ta[i + 2]].map(x => (x || '').length > 34 ? '' : x || '').join(' ').replace(/ ?: ?:? ?/g, ' : ').replace(/\s+/g, ' ');
    let m; if (m = suite.match(/^surface(?: (?:habitable|hab\.?|du bien|interieure|de la maison))?(?: \(m²\))?(?: approx\.?)? ?:? ?(\d{2,4}(?:[.,]\d{1,2})?) ?m²/)) add('surface', n0(m[1]), 'tableau', m[0]);
    if (m = suite.match(/^(?:surface (?:du |de |de la )?(?:terrain|parcelle)|terrain|surf\. terrain|surface exterieure)(?: \(m²\))? ?:? ?(\d{2,6}(?:[.,]\d{1,2})?) ?m²/)) add('terrain', n0(m[1]), 'tableau', m[0]);
    if (m = suite.match(/^(?:surface (?:du |de |de la )?(?:terrain|parcelle)|terrain) ?:? ?(\d{1,2}(?:[.,]\d{1,4})?) ?(?:ha|hectares?)\b/)) add('terrain', Math.round(parseFloat(m[1].replace(',', '.')) * 1e4), 'tableau', m[0]);
    if (m = ta[i].match(/^(\d{2,6}) ?m² (?:de )?terrain$/)) add('terrain', m[1], 'tableau', m[0]);
    if (m = suite.match(/^(?:(?:nombre de |nb\.? (?:de )?)chambres?(?: ?\(s\))? ?:? ?|chambres?(?: ?\(s\))? : |chambres )(\d{1,2})(?! ?m²|[\d,.]| chambre)\b/)) add('chambres', m[1], 'tableau', m[0]);
    if ((m = ta[i].match(/^(\d{1,2}) chambres?$/)) && !R.chambres.some(y => y.ou === 'tableau') && !/^\d{1,3}(?:[.,]\d+)? ?m²/.test(ta[i + 1] || '') ) add('chambres', m[1], 'tableau', m[0]);
    if (m = suite.match(/^(?:nombre de |nb\.? (?:de )?)?pieces?(?: \(s\))? ?:? ?(\d{1,2})(?! ?m²|[\d,.])\b/)) add('pieces', m[1], 'tableau', m[0]);
    if (m = ta[i].match(/^(\d{1,2}) pieces?$/)) add('pieces', m[1], 'tableau', m[0]);
    if (/^(?:1 )?chambre(?: \d)?(?: ?\((\d[\d.,]*) ?m²\))?$/.test(ta[i]) && (/m²/.test(ta[i]) || /^\(?\d{1,3}(?:[.,]\d+)? ?m²/.test(ta[i + 1] || ''))) ch++;
    if (premier && /m²/.test(ta[i]) && (m = ta[i].match(/^(\d{2,4}(?:[.,]\d{1,2})?) ?m²$/)) && !R.surface.some(y => y.ou === 'tableau') && !/terrain|parcelle|garage|cave|grange/.test((ta[i - 1] || '') + (ta[i - 2] || '')) && /chambres?$|pieces?$|surface/.test((ta[i - 1] || '') + '|' + (ta[i + 1] || '')) && (/^\d+ (?:chambres?|pieces?)$|^surface/.test(ta[i - 1] || '') || /^surface/.test(ta[i + 1] || ''))) { add('surface', n0(m[1]), 'tableau', ta[i]); premier = false; }
  }
  if (ch > 1 || ch && !R.chambres.length) add('chambres', ch, 'liste', `liste des pièces : ${ch} chambre${ch > 1 ? 's' : ''}`);
  return R;
}
// La description entière, même coupée en plusieurs paragraphes par le site.
const STOP = /^(?:caracteristiques?|diagnostics?|performance|honoraires|bilan|classe|dpe\b|ges\b|localisation|contacter|voir |lire |partager|les risques|les informations|informations|prix\b|a propos|equipements?|surfaces?$|biens similaires|composition|signaler|details?\b|autres visuels|vue globale|consommation|les plus|proximites|favoris|imprimer|appeler|energie|interieur$|exterieur$|general$|afficher|envoyer|nous contacter|visite virtuelle|votre conseiller|cette annonce)/;
export function description(html, meilleur = '') {
  const T = morceaux(html), cle = plat(meilleur).slice(0, 60), k = T.findIndex(x => x.length > 40 && (cle && plat(x).includes(cle.slice(0, 40)) || cle && cle.includes(plat(x).slice(0, 40)))); if (k < 0) return meilleur;
  let a = k, b = k; while (a > 0 && k - a < 25 && !STOP.test(plat(T[a - 1])) && !/^description/.test(plat(T[a - 1])) && !(T[a - 1].length < 25 && !/m²|m2|chambre|:/.test(T[a - 1]))) a--;
  let vide = 0; while (b < T.length - 1 && b - k < 90 && !STOP.test(plat(T[b + 1]))) { b++; if (T[b].length < 12 && !/\d/.test(T[b])) { if (++vide > 4) break; } else vide = 0; }
  const r = T.slice(a, b + 1).join(' . ').replace(/([.!?:,;]) \. /g, '$1 '); return r.length > meilleur.length * .9 ? r.slice(0, 9000) : meilleur;
}
// Relevé des chiffres d'une page, rangé court : { s:[[130,'tableau']], c:[[5,'donnees']] }.
export const compact = r => ({ s: r.surface.map(x => [x.v, x.ou]), c: r.chambres.map(x => [x.v, x.ou]) }), deplie = r => ({ surface: r.s.map(([v, ou]) => ({ v, ou })), chambres: r.c.map(([v, ou]) => ({ v, ou })) });
export const ficheDe = (r, k) => ['liste', 'tableau', 'titre', 'donnees'].map(o => r[k].find(x => x.ou === o)).find(x => x && !(x.ou === 'liste' && r[k].some(y => y.ou === 'tableau')))?.v;

// Publier ou non : une maison écartée et mal notée disparaît, sauf si la famille l'a déjà vue dans l'application.
export const aGarder = (r, id, montrees) => r.avis !== 'ecartee' || r.note >= 60 || !!montrees[id];
