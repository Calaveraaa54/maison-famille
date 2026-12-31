// Leboncoin : l'application ne lit pas ce site (il l'interdit aux robots). Elle ouvre la bonne recherche, et range les alertes que Leboncoin envoie lui-même par courriel.
export const DEPS_LBC = [['3', 'Allier'], ['63', 'Puy-de-Dôme'], ['23', 'Creuse'], ['15', 'Cantal'], ['19', 'Corrèze'], ['87', 'Haute-Vienne'], ['42', 'Loire'], ['43', 'Haute-Loire']];
export const recherche = (deps, c, particuliers) => `https://www.leboncoin.fr/recherche?category=9&locations=${deps.map(d => 'd_' + d).join(',')}&real_estate_type=1&price=min-${c.prixMax}&square=80-max&land_plot_surface=1400-max${particuliers ? '&owner_type=private' : ''}&sort=time&order=desc`;
// Même maison déjà suivie par le robot chez une agence : même prix à 1 % près, même surface à 3 m² près, même commune ou même code postal.
// Même maison : même prix à 1 % près, même commune (le code postal seul ne suffit pas, il couvre plusieurs villages), et une taille ou un terrain qui concorde. Deux terrains très différents : ce n'est pas elle.
export function jumelle(o, L, plat) { if (!o.prix) return null; const c = plat(o.titre || ''), t = o.terrain; return L.find(a => { if (!a.couts || Math.abs(a.couts.prix - o.prix) > o.prix * .01) return false; const s = a.faits.surface, T = a.faits.terrain, pres = t && T && Math.abs(T - t) <= 5; if (plat(a.commune) !== c && !(o.cp && a.cp === o.cp && (!c || pres))) return false; if (t && T && Math.abs(T - t) > Math.max(t, T) * .3) return false; return !o.surface || !s || Math.abs(s - o.surface) <= 3 || !!pres; }) || null; }
// Lecture d'un texte partagé ou collé : le lien, le prix, la surface, la commune. Ce qui n'est pas écrit reste vide.
export function lireTexte(t) {
  t = String(t || '').replace(/[\u00a0\u202f\u2009]/g, ' '); const n = s => s ? +s.replace(/\D/g, '') : undefined, url = t.match(/https?:\/\/[^\s<>"]+/)?.[0] || '', s = t.replace(/https?:\/\/\S+/g, ' ');
  const prix = n(s.match(/(?<!\d)(\d{1,3}(?:[ .]\d{3})+|\d{4,7}) ?€/)?.[1]), terrain = n(s.match(/terrain[^\d.;]{0,25}(\d{1,3}(?: \d{3})+|\d{2,6}) ?m(?:²|2)/i)?.[1]), v = s.match(/([A-ZÀ-Ý][A-Za-zÀ-ÿ'’ -]{1,40}?) \(?(\d{5})\)?\b/), sf = [...s.matchAll(/(\d{2,4}) ?m(?:²|2)/g)].filter(m => !/terrain[^\d]{0,25}$/i.test(s.slice(0, m.index))).map(m => +m[1])[0];
  return { url, prix: prix >= 5000 ? prix : undefined, surface: sf >= 20 && sf <= 1200 ? sf : undefined, terrain, titre: v ? v[1].trim().replace(/^(?:Maison|Vente|Vends|A|À)\s+(?=[A-ZÀ-Ý])/, '') : '', cp: v?.[2] || '', texte: s.replace(/\s+/g, ' ').trim() };
}
// Le petit programme à coller une fois dans Google Apps Script. Il tourne chez la personne, dans son propre Gmail, et n'envoie que les annonces.
export const script = (base, code) => `// Alertes Leboncoin vers « Notre maison de famille ». Ne partagez pas ce texte : il contient le lien privé de la famille.
const BASE = ${JSON.stringify(base)}, CODE = ${JSON.stringify(code)}, FAIT = 'Maison/lu';

function installer() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('relever').timeBased().everyMinutes(15).create();
  relever();
}

function relever() {
  const etiquette = GmailApp.getUserLabelByName(FAIT) || GmailApp.createLabel(FAIT);
  const fils = GmailApp.search('from:leboncoin newer_than:10d -label:' + FAIT.replace('/', '-'), 0, 30);
  let n = 0, courriels = 0;
  fils.forEach(f => {
    f.getMessages().forEach(m => { courriels++; annonces(m.getBody()).forEach(a => { if (envoyer(a, m.getDate().getTime())) n++; }); });
    f.addLabel(etiquette);
  });
  if (courriels) ecrire('lbc-etat', { par: 'leboncoin', etat: 1, t: Date.now(), courriels: courriels, annonces: n });
  Logger.log(courriels + ' courriel(s) lu(s), ' + n + ' annonce(s) envoyee(s)');
}

function texte(h) {
  return h.replace(/<(style|script)[\\s\\S]*?<\\/\\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;|&#8239;/g, ' ').replace(/&euro;|&#8364;/g, '\\u20ac').replace(/&sup2;|&#178;/g, '\\u00b2').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/&#(\\d+);/g, (x, d) => String.fromCharCode(d)).replace(/\\s+/g, ' ').trim();
}

// Un bloc par annonce : tout ce qui entoure les liens vers une même annonce, jusqu'à la suivante.
function annonces(h) {
  const L = [], vus = {}; let m; const re = /href="([^"]+)"/g;
  while ((m = re.exec(h))) {
    let u = m[1].replace(/&amp;/g, '&'), d = u; for (let k = 0; k < 3; k++) { try { d = decodeURIComponent(d); } catch (e) { break; } }
    const x = d.match(/ventes_immobilieres\\/(\\d{8,12})/) || d.match(/leboncoin\\.fr\\/(?:ad|vi)\\/[^?]*?(\\d{8,12})/);
    if (x && !vus[x[1]]) { vus[x[1]] = 1; L.push({ id: x[1], i: m.index }); }
  }
  return L.map((a, k) => { const t = texte(h.slice(Math.max(0, h.lastIndexOf('<', a.i)), k + 1 < L.length ? h.lastIndexOf('<', L[k + 1].i) : a.i + 6000)).slice(0, 700); return { id: a.id, texte: t }; });
}

function envoyer(a, t) {
  const prix = (a.texte.match(/(\\d{1,3}(?:[ .\\u202f\\u00a0]\\d{3})+|\\d{4,7}) ?\\u20ac/) || [])[1];
  if (!prix) return false; // sans prix lisible, on n'invente rien
  return ecrire('lbc-' + a.id, { par: 'leboncoin', t: t, url: 'https://www.leboncoin.fr/ad/ventes_immobilieres/' + a.id, prix: Number(prix.replace(/\\D/g, '')), texte: a.texte });
}

function ecrire(id, o) {
  const r = UrlFetchApp.fetch(BASE + '/familles/' + CODE + '/direct/offres/' + id + '.json', { method: 'put', contentType: 'application/json', payload: JSON.stringify(JSON.stringify(o)), muteHttpExceptions: true });
  return r.getResponseCode() === 200;
}
`;
// Page de résultats copiée par la personne (Ctrl+A, Ctrl+C) puis collée ici : une ligne par annonce, avec son lien quand il est présent.
const PRIX = /(?<!\d)(\d{1,3}(?:[ .]\d{3})+|\d{4,7}) ?€(?![ |]*(?:\/|par\b))/g;
export function lirePage(texte, liens = []) {
  const t = String(texte || '').replace(/\s*[\r\n]\s*/g, ' | ').replace(/[\u00a0\u202f\u2009\s]+/g, ' '), P = [...t.matchAll(PRIX)].map(m => m.index).reduce((R, i) => (!R.length || /(?<!\d)\d{5}(?!\d)/.test(t.slice(R.at(-1), i)) ? R.push(i) : 0, R), []), L = [], vus = new Set();
  P.forEach((a, k) => { const bloc = t.slice(a, Math.min(P[k + 1] ?? t.length, a + 420)), x = lireTexte(bloc); if (!x.prix || !x.cp || !x.surface) return; const cle = [x.prix, x.surface, x.cp].join('-'); if (vus.has(cle)) return; vus.add(cle);
    const l = liens.find(l => { const y = lireTexte(l.texte); return y.prix === x.prix && y.surface === x.surface && y.cp === x.cp; });
    L.push({ ...x, id: l?.id || cle, texte: bloc.trim().slice(0, 400), url: l ? 'https://www.leboncoin.fr/ad/ventes_immobilieres/' + l.id : `https://www.leboncoin.fr/recherche?category=9&locations=${encodeURIComponent(x.titre + '_' + x.cp)}&price=${x.prix}-${x.prix}` }); });
  return L;
}
// Dans une page copiée, chaque lien d'annonce et le plus petit bloc qui contient aussi son prix et sa commune.
export function liensDe(doc) { const M = new Map(); for (const a of doc.querySelectorAll('a[href*="ventes_immobilieres/"]')) { const id = a.getAttribute('href').match(/ventes_immobilieres\/(\d{8,12})/)?.[1]; if (!id || M.has(id)) continue; let e = a; for (let k = 0; e && k < 12; k++, e = e.parentElement) { const x = lireTexte(e.textContent.replace(/(€|m²)/g, '$1 ')); if (x.prix && x.cp && x.surface) { M.set(id, { id, texte: e.textContent.replace(/(€|m²)/g, '$1 ') }); break; } } } return [...M.values()]; }
export const horsCriteres = (o, c) => o.prix > c.prixMax ? 'trop chère' : o.surface < 80 ? 'trop petite' : o.terrain && o.terrain < c.terrainMin * .9 ? 'terrain trop petit' : '';
