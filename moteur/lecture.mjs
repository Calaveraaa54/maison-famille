// Lecture générique des pages : évite d'écrire un programme fragile par site.
import { norme, extraireFaits, sansAccent, creux } from '../site/analyse.mjs';
import { relever, description } from './releves.mjs';
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', euro: '€', eacute: 'é', egrave: 'è', ecirc: 'ê', agrave: 'à', acirc: 'â', ccedil: 'ç', ocirc: 'ô', icirc: 'î', ugrave: 'ù', ucirc: 'û', sup2: '²', rsquo: '’', laquo: '«', raquo: '»', hellip: '…', ndash: '–', mdash: '—', oelig: 'œ', deg: '°', iuml: 'ï', euml: 'ë', Eacute: 'É', Agrave: 'À', bull: '•', thinsp: ' ', ensp: ' ', emsp: ' ' };
const MAXP = 14; // photos gardées par annonce
export const decode = s => s.replace(/&(amp|quot);(?=#?\w+;)/g, '&').replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&(\w+);/g, (m, n) => ENT[n] ?? m);
const nettoyer = h => h.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|noscript|template|head)\b[\s\S]*?<\/\1>/gi, ' ');
export const texteDe = h => decode(nettoyer(h).replace(/<sup>\s*2\s*<\/sup>/gi, '²').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
export const prixDans = t => { const m = norme(t).match(/(\d{4,7}) ?(?:€|euros?\b|eur\b)/g); if (!m) return null; const p = m.map(x => parseInt(x, 10)).filter(x => x >= 5000 && x < 9e6); return p[0] ?? null; };

// Prix lu dans un seul morceau de texte à la fois : « 1 salle d'eau » suivi de « 385 000 € » ne devient pas 1 385 000 €.
const NUM = '(?<![\\d.,])(\\d{1,3}(?:[ .]\\d{3}){1,2}|\\d{4,7})(?:,\\d\\d)? ?(?:€|euros?\\b|eur\\b)';
const val = m => { const v = m ? +m[1].replace(/[ .]/g, '') : 0; return v >= 5000 && v < 9e6 ? v : null; };
const pl = s => s.replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/ +/g, ' ');
export function prixFiche(html, entetes, h1) {
  for (const e of entetes) { const v = val(pl(e).match(new RegExp(NUM, 'i'))); if (v) return { prix: v, sur: true }; }
  const corps = nettoyer(html), i = h1 ? corps.search(/<h1\b/i) : 0, noeuds = corps.slice(Math.max(0, i - 3000)).split(/<[^>]+>/).map(x => pl(decode(x)).trim()).filter(Boolean).slice(0, 700);
  for (let k = 0; k < noeuds.length; k++) if (/^(?:prix|prix de vente|prix hai|prix fai)\b(?!.*(?:m²|m2|net))/i.test(noeuds[k])) { const v = val(noeuds.slice(k, k + 3).join(' ').match(new RegExp(NUM, 'i'))); if (v) return { prix: v, sur: true }; }
  for (let k = 0; k < noeuds.length; k++) { const n = /^(?:€|euros?)/i.test(noeuds[k + 1] || '') && noeuds[k].length < 14 ? noeuds[k] + ' €' : noeuds[k]; if (/m²|m2|net vendeur|hors honoraires|mensualit|capital|garantie|taxe|entre/i.test(n)) continue; const v = val(n.match(new RegExp(NUM, 'i'))); if (v) return { prix: v, sur: n.length < 40 }; }
  return { prix: null, sur: false };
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
    out.push({ url, texte: t.slice(0, 1500), prix: prixDans(prixAvant ? texteDe(h.slice(deb, p.b)) : t) });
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
  return { titre: (h1.length > 12 && h1.length < 160 ? h1 : meta('og:title') || titrePage).slice(0, 160), titrePage, texte: texte.slice(0, 9000), rel, page: plein.slice(k, k + 14000), faits: { ...f, ...Object.fromEntries(Object.entries(ff).filter(([, v]) => v)) }, dpe: dpe?.[1] || f.dpe || null, photos: photos.slice(0, MAXP), ...prixFiche(html, [h1, meta('og:title'), titrePage, meta('description')], h1), cp: zone.match(/code postal ?:? ?(\d{5})\b/)?.[1] || null, retiree: /annonce (?:n'est plus|a ete supprimee|expiree|indisponible)|bien (?:n'est plus|vendu|indisponible)|n'est plus (?:disponible|en ligne)/.test(sansAccent(plein.slice(k, k + 2500) + titrePage)) };
}
