// Lecture générique des pages : évite d'écrire un programme fragile par site.
import { norme, extraireFaits, sansAccent, creux } from '../site/analyse.mjs';
import { relever, description } from './releves.mjs';
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', euro: '€', eacute: 'é', egrave: 'è', ecirc: 'ê', agrave: 'à', acirc: 'â', ccedil: 'ç', ocirc: 'ô', icirc: 'î', ugrave: 'ù', ucirc: 'û', sup2: '²', rsquo: '’', laquo: '«', raquo: '»', hellip: '…', ndash: '–', mdash: '—', oelig: 'œ', deg: '°', iuml: 'ï', euml: 'ë', Eacute: 'É', Agrave: 'À', bull: '•', thinsp: ' ', ensp: ' ', emsp: ' ' };
const MAXP = 14; // photos gardées par annonce
export const decode = s => s.replace(/&(amp|quot);(?=#?\w+;)/g, '&').replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&(\w+);/g, (m, n) => ENT[n] ?? m);
const nettoyer = h => h.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|noscript|template|head)\b[\s\S]*?<\/\1>/gi, ' ');
export const texteDe = h => decode(nettoyer(h).replace(/<sup>\s*2\s*<\/sup>/gi, '²').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
export const prixDans = t => montants(t).find(x => x.bon)?.v ?? null;

// Prix lu dans un seul morceau de texte à la fois : « 1 salle d'eau » suivi de « 385 000 € » ne devient pas 1 385 000 €.
const NUM = '(?<![\\d.,])(\\d{1,3}(?:[ .]\\d{3}){1,2}|\\d{4,7})(?:[.,]\\d\\d(?!\\d))? ?(?:€|euros?\\b|eur\\b)';
const val = m => { const v = m ? +m[1].replace(/[ .]/g, '') : 0; return v >= 5000 && v < 9e6 ? v : null; };
const pl = s => s.replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/ +/g, ' ');
// Un montant n'est pas un prix de vente s'il est précédé ou suivi de ces mots : loyer, rapport locatif, honoraires, prix net vendeur, taxe, énergie, mensualité…
const AVANT = /(?:loyers?|locati(?:f|ve|on)s?|rapport|revenus?|rendement|rapporte|honoraires?(?: [a-z']+){0,4}|commission|frais(?: [a-z']+){0,3}|hors (?:honoraires?|frais)(?: [a-z']+){0,3}|net(?: au)? vendeur|taxe[^.]{0,30}|foncier\w*|charges(?: [a-z']+){0,3}|entre|mensualites?|mensuel\w*|capital|garantie|energi\w*|estimes?|ancien prix|prix (?:au|du|par) m²|depot|subvention\w*|facture\w*)(?: (?:ttc|ht|de|d'environ|d'|est|a|:|=|annuels?|environ|prix|soit|moyens?|au|du))*[ :=(–-]*$/;
const AVANT0 = /(?:vendeur|copropriete|et|par mois|chauffage|travaux|budget|devis|apport|au lieu de|economie\w*|supplement|en sus|valeur|baisse(?: de prix)?(?: de)?|loue[es]*|estime[es]*)(?: (?:ttc|ht|de|d'environ|d'|est|a|:|=|annuels?|environ|prix|soit|moyens?|au|du))*[ :=(–-]*$/;
const APRES = /^[ )]*(?:ttc|ht|hc|cc)?[ ,(]*(?:\/|par|le|du) ?(?:m²|m2|mois|an\b|an[ne]+|trimestre)|^[ )]*(?:ttc|ht)?[ ,(]*(?:hors (?:honoraires|frais)|net(?: au)? vendeur|d'honoraires|de (?:frais|commission|charges|loyer|taxe|travaux|foncier|capital)|mensuel|annuel|\/ ?an)/;
// Tous les montants d'un morceau de page, dans l'ordre, chacun avec son verdict : prix de vente possible ou non.
export function montants(html, max = 700) {
  const N = nettoyer(html).split(/<[^>]+>/).map(x => pl(decode(x)).trim()).filter(Boolean).slice(0, max), S = [];
  for (let k = 0; k < N.length; k++) { let n = N[k]; if (/^[\d .]{4,12}$/.test(n) && /^(?:€|euros?\b)/i.test(N[k + 1] || '')) n += ' €';
    for (const m of n.matchAll(new RegExp(NUM, 'gi'))) { const v = val(m); if (!v) continue; const dedans = n.slice(0, m.index), av = norme((dedans.length < 45 ? [N[k - 2], N[k - 1]].filter(x => x && x.length < 90).join(' ') + ' ' : '') + dedans).slice(-90), ap = norme(n.slice(m.index + m[0].length) + (n.length - m.index - m[0].length < 25 ? ' ' + (N[k + 1] || '') : '')).trim().slice(0, 60);
      S.push({ v, bon: !AVANT.test(av.trim()) && !AVANT0.test(norme(dedans).trim()) && !APRES.test(ap), dit: /(?:^|\W)prix(?: de vente| hai| fai| affiche)?(?: ttc)?[ :]*$/.test(av.trim()), seul: n.length < 40, k }); } }
  return S;
}
export function prixFiche(html, entetes, h1) {
  for (const e of entetes) { const v = val(pl(e).match(new RegExp(NUM, 'i'))); if (v && montants(e)[0]?.bon) return { prix: v, sur: true }; }
  const corps = nettoyer(html), i = h1 ? corps.search(/<h1\b/i) : 0, M = montants(corps.slice(Math.max(0, i - 3000))).filter(x => x.bon), fois = x => M.filter(y => y.v === x.v).length;
  const x = M.find(y => y.seul && y.dit) || M.find(y => y.seul) || M.find(y => y.dit) || M[0]; return x ? { prix: x.v, sur: x.dit || x.seul || fois(x) > 1 } : { prix: null, sur: false };
}
// Le prix écrit par le site lui-même dans ses données (celles que lisent les moteurs de recherche) : le plus fiable quand il existe.
export function prixDonnees(html) { const S = new Set(); for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) { let o; try { o = JSON.parse(m[1]); } catch { continue; } const voir = (x, p) => { if (Array.isArray(x)) x.forEach(y => voir(y, p)); else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (k === 'price' && /^\d{4,7}(?:\.\d+)?$/.test(String(v)) && !/loc|rent/i.test(String(x.businessFunction || ''))) S.add(Math.round(+v)); else voir(v, k); } }; voir(o, ''); } return S.size === 1 ? [...S][0] : null; }
// Trois témoins : la liste du site, la fiche lue, les données de la page. Deux d'accord suffisent. En désaccord, la liste l'emporte si son montant est bien écrit comme prix dans la fiche ; sinon le prix est douteux et la maison n'est pas montrée.
export function trancherPrix({ liste = null, prix = null, sur = false, donnees = null, tous = [] }) {
  if (donnees && (donnees === liste || donnees === prix)) return { prix: donnees, sur: true }; if (liste && liste === prix) return { prix, sur: true };
  if (liste && tous.includes(liste)) return { prix: liste, sur: true }; if (donnees && !liste) return { prix: donnees, sur: true };
  if (!liste && !donnees && prix) return { prix, sur }; return { prix: liste || donnees || prix, sur: false };
}
// Plan de site ou réponse WordPress : seulement des adresses, sans prix.
export const lirePlan = (t, re) => [...new Set((t.replace(/\\\//g, '/').match(/https?:\/\/[^\s"'<>\\]+/g) || []).filter(u => re.test(u) && !/\.(?:jpe?g|png|webp)|\/feed|wp-json/.test(u)))].map(url => ({ url, texte: '', prix: null }));
// Découpe une page de résultats en blocs, un par annonce.
export function lireListe(html, base, re, prixAvant = false) {
  const h = html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' '), vus = new Map();
  for (const m of h.matchAll(/(?:href|data-lien)=["']([^"'#]+)["']/g)) { const brut = decode(m[1]).trim(); if (!re.test(brut)) continue; let u; try { u = new URL(brut, base).href.replace(/[?&](agency|utm_\w+|source)=[^&]*/g, ''); } catch { continue; } if (!vus.has(u)) vus.set(u, { a: m.index, b: m.index }); else vus.get(u).b = m.index; }
  const l = [...vus].sort((x, y) => x[1].a - y[1].a), out = [];
  l.forEach(([url, p], i) => {
    const deb = prixAvant ? (i ? l[i - 1][1].b : Math.max(0, p.a - 6000)) : Math.max(0, h.lastIndexOf('<', p.a));
    const fin = prixAvant ? Math.min(h.length, p.b + 2500) : (l[i + 1] ? h.lastIndexOf('<', l[i + 1][1].a) : Math.min(h.length, p.b + 6000));
    const bloc = h.slice(deb, Math.max(fin, p.b)), t = texteDe(bloc);
    out.push({ url, texte: t.slice(0, 1500), prix: prixDans(prixAvant ? h.slice(deb, p.b) : bloc) });
  });
  return out;
}

function descriptions(o, out = []) { if (Array.isArray(o)) o.forEach(x => descriptions(x, out)); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'description' && typeof v === 'string') out.push(v); else descriptions(v, out); } return out; }
const MOTS = /chambre|cuisine|sejour|salon|terrain|salle d|grange|dependance|etage|rez|toiture|chauffage|calme/g;

export function lireFiche(html, url) {
  const meta = n => { const m = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]*content=(?:"([^"]*)"|'([^']*)')`, 'i')) || html.match(new RegExp(`<meta[^>]+content="([^"]*)"[^>]*(?:property|name)=["']${n}["']`, 'i')); return m ? decode(m[1] ?? m[2] ?? '').trim() : ''; };
  const titrePage = decode(html.match(/<title[^>]*>([^<]*)/i)?.[1] || '').trim(), h1 = texteDe(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '');
  const cand = [meta('og:description'), meta('description')];
  for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) { try { cand.push(...descriptions(JSON.parse(m[1])).map(texteDe)); } catch { } }
  const corps = nettoyer(html);
  const blocs = corps.replace(/<br\s*\/?>/gi, ' ').replace(/<\/?(?:p|b|i|strong|em|span|u|font|a|sup)\b[^>]*>/gi, ' ').split(/<[^>]+>/).map(b => decode(b).replace(/\s+/g, ' ').trim()).filter(b => b.length > 80);
  cand.push(...blocs);
  let texte = '', best = 0;
  for (const c of cand) { const n = new Set(sansAccent(c).match(MOTS) || []).size, s = Math.min(c.length, 4000) * (n + .2); if (s > best && !creux(c) && !/cookies|politique de confidentialite|mentions legales/.test(sansAccent(c).slice(0, 300))) { best = s; texte = c; } }
  texte = description(html, texte); const rel = relever(html, url);
  const plein = texteDe(html), k = h1 ? Math.max(0, plein.indexOf(h1)) : 0, zone = norme(plein.slice(k, k + 9000)).replace(/^([^]{500,}?)(?:biens|annonces|proprietes|maisons) (?:similaires|susceptibles)[^]*$/, '$1');
  const f = extraireFaits(titrePage + ' ' + h1, texte), ff = {};
  const g = (re, min, max) => { const m = zone.match(re); const v = m && +(m[1]); return v >= min && v <= max ? v : null; };
  ff.surface = g(/surface (?:habitable|hab\.?)? ?:? ?(\d{2,4}) ?m²/, 20, 1500);
  const rM2 = /(?:surface (?:du |de )?(?:terrain|parcelle)|terrain|surf\. terrain|parcelle) ?:? ?(\d{2,6}) ?m²/, hect0 = zone.match(/(?:surface )?terrain ?:? ?(\d{1,2}(?:[.,]\d{1,4})?) ?ha\b/), hect = hect0 && !(zone.search(rM2) >= 0 && zone.search(rM2) < hect0.index) ? hect0 : null; ff.terrain = hect ? Math.round(parseFloat(hect[1].replace(',', '.')) * 1e4) : g(rM2, 50, 900000) || g(/(\d{3,6}) ?m² de terrain/, 50, 900000);
  ff.chambres = g(/(?:nombre de )?chambres? ?\(?s?\)? ?: ?(\d{1,2})\b/, 1, 20) || g(/\b(\d{1,2}) chambres?\b/, 1, 20);
  ff.pieces = g(/(?:nombre de )?pieces? ?\(?s?\)? ?: ?(\d{1,2})\b/, 1, 30) || g(/\b(\d{1,2}) pieces?\b/, 1, 30);
  const dpe = html.match(/(?:DPE|[Cc]lasse [ÉEé]nergi\w*|energy[-_ ]?(?:class|rating)|dpe[-_ ]?(?:lettre|classe|value)?)["'\s:=>-]{1,6}(?:classe\s+)?["']?([A-G])\b(?![\w'])/) || html.match(/(?:DPE classe |DPE_v07-2021\/|energetique |énergétique |énergétique excessive : classe |energie \(DPE\)","value":"|énergie \(DPE\)","value":")([A-G])\b(?!')/) || html.toUpperCase().match(/\bDPE-([A-G]) TEXT-FOREGROUND/);
  const photos = [], vu = new Set();
  const im = u => { try { const x = new URL(decode(u), url).href; if (/^https:/.test(x) && !/logo|picto|icon|avatar|profile|sprite|novisu|\.svg|placeholder/i.test(x)) { const c = x.replace(/[?&](w|h|q|width|height)=\d+/g, ''); if (!vu.has(c)) { vu.add(c); photos.push(x); } } } catch { } };
  if (meta('og:image')) im(meta('og:image'));
  // Galerie : images rangées dans le même dossier que la photo principale, donc de la même annonce.
  const premiere = photos[0], brut = decode(html.replace(/\\u002F|\\\//gi, '/'));
  const ch = premiere ? new URL(premiere).pathname.split('/') : [], cles = [];
  if (ch.length) { const nom = ch.at(-1), dir = ch.at(-2) || ''; if (/^[a-f\d]{16,}$|^\d{4,}$/.test(dir)) cles.push('/' + dir + '/'); const pre = nom.match(/^(?:.{20,}?--|c21(?:_\d+){3}_|\d{3,}_(?=\d{8,}))/)?.[0]; if (pre) cles.push(pre); const ref = url.match(/(\d{5,})\/?$/)?.[1]; if (ref && premiere.includes('/' + ref + '/')) cles.push('/' + ref + '/'); }
  if (/immocentrefrance/.test(url)) cles.push('/Cello/2272/media/');
  // Galeries propres à chaque site : seulement le carrousel de CETTE annonce, jamais les « annonces similaires ».
  const site = new URL(url).host, gal = /fnaim/.test(site) ? /class="imageAnnonce"[^>]*href="([^"]+)"/g : /paruvendu/.test(site) ? /pic_main'\)\.attr\('src','([^']+)'/g : /century21/.test(site) ? /(\/imagesBien\/[^\s"'<>)\\,]+\.jpe?g)/gi : /iadfrance/.test(site) ? /(https:\/\/images\.iadfrance\.fr\/property\/broadcast\/[^\s"'<>)\\,?]+)/g : null;
  if (gal && premiere) { const nomP = premiere.split('?')[0].split('/').pop(), c21 = nomP.match(/^c21(?:_\d+){3}_/)?.[0], v7 = parseInt(nomP.slice(0, 8), 16);
    for (const m of brut.matchAll(gal)) { const n = m[1].split('?')[0].split('/').pop(); if (photos.length >= MAXP) break; if (c21 && !n.startsWith(c21) || /iadfrance/.test(site) && !(Math.abs(parseInt(n.slice(0, 8), 16) - v7) <= 1)) continue; const cle = /century21/.test(site) ? n.match(/[\dA-F-]{36}/i)?.[0] || n : /paruvendu/.test(site) ? m[1].split('?')[0] : n; if (!photos.some(p => p.includes(cle))) im(/iadfrance/.test(site) ? m[1] + '?format=jpeg&width=1200' : m[1]); } }
  if (cles.length && !gal) for (const m of brut.matchAll(/(?:https?:)?\/\/[^\s"'<>()\\,]+/g)) {
    if (photos.length >= MAXP) break; if (/\/Cello\/2272\/.*\.(?:png|webp)$|image_name_(?!910n)/.test(m[0]) || !cles.some(c => m[0].includes(c)) || /\.(?:js|css|json|html?|php)\b/.test(m[0]) || m[0].includes(new URL(url).pathname)) continue;
    const n = m[0].split('?')[0].split('/').pop().replace(/\.\w+$/, ''); if (n && !photos.some(p => p.includes(n))) im(m[0].replace(/^\/\//, 'https://'));
  }
  return { titre: (h1.length > 12 && h1.length < 160 ? h1 : meta('og:title') || titrePage).slice(0, 160), titrePage, texte: texte.replace(/^.{0,40}Lia est la seule[^:]{0,120}: ?/, '').slice(0, 9000), rel, page: plein.slice(k, k + 14000), faits: { ...f, ...Object.fromEntries(Object.entries(ff).filter(([, v]) => v)) }, dpe: dpe?.[1] || f.dpe || null, photos: photos.slice(0, MAXP), ...prixFiche(html, [h1, meta('og:title'), titrePage], h1), donnees: prixDonnees(html), tous: [...new Set(montants(corps.slice(Math.max(0, corps.search(/<h1\b/i) - 3000))).filter(x => x.bon).map(x => x.v))], cp: zone.match(/code postal ?:? ?(\d{5})\b/)?.[1] || null, retiree: /annonce (?:n'est plus|a ete supprimee|expiree|indisponible)|bien (?:n'est plus|vendu|indisponible)|n'est plus (?:disponible|en ligne)/.test(sansAccent(plein.slice(k, k + 2500) + titrePage)) };
}

// Vendue, sous offre, sous compromis : lu sur la page de l'annonce elle-même, avant les « biens similaires » (qui sont souvent, eux, déjà vendus) et jamais dans un menu.
const FIN_FICHE = /biens? similaires?|pourraient (?:aussi )?vous (?:plaire|int)|les autres (?:biens|annonces|maisons) (?:correspondant|de l|du )|consulter les autres biens|id="prod_similar"|<footer/i;
const PRIS = [/sous[\s-]+(?:offre|compromis|promesse de vente)\b/i, /offre accept[ée]e/i, /compromis (?:de vente )?(?:sign[ée]|en cours)/i, /(?:bien|annonce|maison)[^<.]{0,30} n[’'e ]{1,2}est plus (?:disponible|[àa] la vente|en ligne)/i, />\s*(?:bien )?vendue?\s*!?\s*</i, /(?:^|["'>(*\s-])VENDUE?\s?(?:!|-|–|:|\*)/];
export function prise(html) {
  let h = String(html || '').replace(/<(script|style)(?![^>]*ld\+json)[\s\S]*?<\/\1>/gi, ' ').replace(/&#x27;|&#0?39;|&rsquo;|&#8217;/g, "'").replace(/&eacute;|&#233;|&#xE9;/gi, 'é').replace(/&nbsp;|&#160;/g, ' '); const h1 = h.search(/<h1/i), k = h.slice(Math.max(0, h1)).search(FIN_FICHE), f = k < 0 ? h.length : Math.max(0, h1) + k, av = h1 > 0 ? h.slice(0, h1).search(/biens? similaires?\s*:|id="prod_similar"/i) : -1; h = h.slice(0, av > 0 ? Math.min(f, av) : f);
  h = h.replace(/<nav[\s\S]*?<\/nav>/gi, ' ').replace(/<a\b[^>]*>(?:(?!<\/a>)[\s\S]){0,400}?<\/a>/gi, m => /<img|<h[1-3]/i.test(m) ? m : ' ').replace(/(?:pas|jamais|ni) (?:encore )?sous (?:offre|compromis)/gi, ' ');
  for (const r of PRIS) { const m = h.match(r); if (m) return m[0].replace(/[<>"'(*:-]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 40); } return '';
}
