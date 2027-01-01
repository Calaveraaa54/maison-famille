// L'enquête : dates réelles de mise en ligne, historique de prix, DPE officiel (ADEME), voisins et routes (IGN).
import { json, attendre } from './reseau.mjs';
const MOIS = { janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12 };
const ok = d => /^20[12]\d-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/.test(d) && d <= new Date().toISOString().slice(0, 10) ? d : null;

// Date de mise en ligne : seulement une date que la page rattache clairement à l'annonce.
export function dateAnnonce(html, url) {
  const s = html.replace(/&quot;/g, '"').replace(/&#x3A;/gi, ':').replace(/\\"/g, '"');
  const iso = [/"datePosted"\s*:\s*"(\d{4}-\d\d-\d\d)/, /\bdateCreation"?\s*:\s*"(\d{4}-\d\d-\d\d)/, /article:published_time"[^>]{0,30}content="(\d{4}-\d\d-\d\d)/];
  if (/immocentrefrance/.test(url)) iso.unshift(/"online_at"\s*:\s*"(\d{4}-\d\d-\d\d)/);
  if (/vichyssoise/.test(url)) iso.unshift(/"@type":"WebPage"[^{}]{0,900}?"datePublished":"(\d{4}-\d\d-\d\d)/, /"datePublished":"(\d{4}-\d\d-\d\d)/);
  for (const r of iso) { const d = ok(s.match(r)?.[1] || ''); if (d) return { date: d, preuve: 'date donnée par la page' }; }
  const t = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), m = t.match(/annonce publiee le (\d{1,2})(?:er)? ([a-z]+) (20\d\d)/);
  if (m && MOIS[m[2]]) { const d = ok(`${m[3]}-${String(MOIS[m[2]]).padStart(2, '0')}-${m[1].padStart(2, '0')}`); if (d) return { date: d, preuve: 'date affichée dans l\'annonce' }; }
  const v = /iadfrance/.test(url) && s.match(/"validFrom":"(\d\d)\/(\d\d)\/(20\d\d)"/); if (v) { const d = ok(`${v[3]}-${v[2]}-${v[1]}`); if (d) return { date: d, preuve: 'date donnée par la page' }; }
  return null;
}
// Historique des prix publié par LeSiteImmo dans sa page.
export function histoPrix(html) {
  const j = html.match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([^]*?)<\/script>/); if (!j) return [];
  try { const N = JSON.parse(j[1]), L = []; for (const o of N) if (o && typeof o === 'object' && !Array.isArray(o) && 'date_variation' in o && 'price' in o) { const d = N[o.date_variation], p = +N[o.price]; if (typeof d === 'string' && ok(d.slice(0, 10)) && p >= 5000) L.push([d.slice(0, 10), p]); }
    return L.sort((a, b) => a[0].localeCompare(b[0])).filter((x, i, t) => !i || x[1] !== t[i - 1][1]); } catch { return []; }
}
export function mesuresDpe(html, texte) {
  const h = html.replace(/&nbsp;/g, ' '), n = m => m ? [+m[1], +m[2]] : null;
  let r = n(h.match(/DPE_v07-2021\/[A-G]\/(\d{2,3})\/[A-G]\/(\d{1,3})\//)) || n(h.match(/[?&;]dpe=(\d{2,3})&(?:amp;)?ges=(\d{1,3})/));
  if (!r) { const t = texte.replace(/\s+/g, ' '), a = t.match(/(\d{2,3}) ?kwh(?:ep)?\/m[²2]/i); if (a) { const b = t.slice(a.index, a.index + 260).match(/(\d{1,3})\*? ?kg ?(?:éq|eq)? ?-?co/i); r = [+a[1], b ? +b[1] : null]; } }
  return r && r[0] >= 20 && r[0] < 1000 ? { kwh: r[0], ges: r[1] } : null;
}
const CH = 'numero_dpe,date_etablissement_dpe,etiquette_dpe,surface_habitable_logement,annee_construction,periode_construction,type_energie_principale_chauffage,qualite_isolation_enveloppe,qualite_isolation_murs,qualite_isolation_menuiseries,qualite_isolation_plancher_bas,qualite_isolation_plancher_haut_comble_perdu,qualite_isolation_plancher_haut_comble_amenage,cout_total_5_usages,conso_5_usages_par_m2_ep,emission_ges_5_usages_par_m2,coordonnee_cartographique_x_ban,coordonnee_cartographique_y_ban,score_ban,statut_geocodage,type_batiment,adresse_ban,numero_voie_ban';
// Un seul DPE de la commune doit avoir exactement les mêmes mesures, sinon on ne conclut rien.
export async function dpeOfficiel(a) {
  if (!a.kwh || a.ges == null || !a.insee) return null;
  const q = `code_insee_ban:"${a.insee}" AND conso_5_usages_par_m2_ep:${a.kwh} AND emission_ges_5_usages_par_m2:[${a.ges - 1} TO ${a.ges + 1}]`;
  const j = await json(`https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant/lines?size=20&select=${CH}&qs=${encodeURIComponent(q)}`); await attendre(250);
  let L = (j.results || []).filter(x => x.type_batiment !== 'appartement'); if (a.surface) L = L.filter(x => Math.abs(x.surface_habitable_logement - a.surface) <= Math.max(6, a.surface * .12));
  if (new Set(L.map(x => x.adresse_ban + '|' + x.surface_habitable_logement)).size !== 1) return { trouve: false };
  const x = L.sort((p, r) => r.date_etablissement_dpe.localeCompare(p.date_etablissement_dpe))[0];
  return { trouve: true, sur: !!a.surface && Math.abs(x.surface_habitable_logement - a.surface) <= 3, num: x.numero_dpe, date: x.date_etablissement_dpe, classe: x.etiquette_dpe, surface: Math.round(x.surface_habitable_logement), annee: x.annee_construction || null, periode: x.periode_construction || null, chauffage: x.type_energie_principale_chauffage || null, cout: Math.round(x.cout_total_5_usages) || null,
    isolation: { ensemble: x.qualite_isolation_enveloppe, murs: x.qualite_isolation_murs, fenetres: x.qualite_isolation_menuiseries, sol: x.qualite_isolation_plancher_bas, toit: x.qualite_isolation_plancher_haut_comble_perdu || x.qualite_isolation_plancher_haut_comble_amenage },
    xy: x.numero_voie_ban && x.score_ban >= .6 ? [x.coordonnee_cartographique_x_ban, x.coordonnee_cartographique_y_ban] : null };
}
const wfs = (couche, [x, y], r) => `https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=${couche}&OUTPUTFORMAT=application/json&SRSNAME=EPSG:2154&COUNT=600&BBOX=${x - r},${y - r},${x + r},${y + r},EPSG:2154`;
const seg = ([px, py], a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / l)) : 0; return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); };
const lignes = g => g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' || g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : [];
const dist = (p, g) => Math.min(...lignes(g).flatMap(l => l.slice(1).map((b, i) => seg(p, l[i], b))));
export async function alentours(xy) {
  const R = await json(wfs('BDTOPO_V3:troncon_de_route', xy, 600)); await attendre(250); const V = await json(wfs('BDTOPO_V3:batiment', xy, 150)); await attendre(250);
  const F = await json(wfs('BDTOPO_V3:troncon_de_voie_ferree', xy, 1500)).catch(() => ({ features: [] }));
  const g = (R.features || []).filter(f => ['1', '2', '3'].includes(String(f.properties.importance))).map(f => [Math.round(dist(xy, f.geometry)), f.properties.cpx_numero || f.properties.numero || '']).sort((a, b) => a[0] - b[0])[0];
  const bat = (V.features || []).filter(f => !/annexe|agricole/i.test((f.properties.usage_1 || '') + ' ' + (f.properties.nature || ''))).map(f => [dist(xy, f.geometry), +f.properties.nombre_de_logements || 0]).sort((a, b) => a[0] - b[0]).filter(b => b[1] > 0);
  const fer = (F.features || []).filter(f => !/non exploit|abandon/i.test(f.properties.etat_de_l_objet || '')).map(f => Math.round(dist(xy, f.geometry))).sort((a, b) => a - b)[0];
  return { route: g ? { m: g[0], nom: g[1] } : null, logements100: bat.slice(1).filter(b => b[0] <= 100).length, voisin: bat[1] ? Math.round(bat[1][0]) : null, train: fer ?? null };
}
