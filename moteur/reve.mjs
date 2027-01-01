// « Fais-moi rêver » : de vraies maisons à vendre, bonnes partout sauf sur la distance. 100 000 € au plus, travaux compris.
// Usage : node moteur/reve.mjs preparer  →  dossier de travail reve/ ; puis (dans reve/) node ../moteur/veille.mjs ; puis node moteur/reve.mjs choisir
import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; import { sources } from './sources.mjs';
export const PLAFOND = 100000, DEPS = ['58', '36', '52', '55', '88', '70', '61', '53', '22', '56', '79', '86', '16', '24', '12', '65', '32', '43', '71', '89', '08', '29', '50', '72'];
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8')), CLES = ['budget', 'terrain', 'dependance', 'espace', 'rdc', 'calme', 'isolement'];
// Coût des travaux retenu : l'estimation du moteur. Si l'annonce n'en dit rien, on ne l'invente pas : la fiche le dit, et le prix doit laisser au moins 15 000 € de marge.
export const travaux = x => x.travaux?.niveau === 'inconnu' ? null : x.travaux?.estime ?? (x.travaux?.bas != null && x.travaux?.haut != null ? Math.round((x.travaux.bas + x.travaux.haut) / 2) : null);
// La commune de la fiche doit être celle du lien de l'annonce : sinon on ne sait pas où est la maison, et on ne la montre pas.
const sl = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/\bsaint(e?)-/g, 'st$1-').replace(/^-|-$/g, '');
export const bonLieu = x => (x.liens || []).some(l => sl(l.url).includes(sl(x.commune)));
export function rever(L, n = 40, compte = {}) {
  const bons = [], non = k => { compte[k] = (compte[k] || 0) + 1; };
  for (const x of L) {
    const e = Object.fromEntries((x.criteres || []).map(c => [c.id, c.etat])), t = travaux(x), p = x.couts?.prix, ensus = x.couts?.frais?.etat === 'ensus' ? x.couts.frais.montant || 0 : 0;
    if (!p || x.travaux?.nue || (x.redhibitoires || []).length || !x.photos?.length) { non('prix, photos ou défaut bloquant'); continue; } if (/\b(?:cette|voici une|grande|belle|authentique)(?: [a-z-]+){0,2} granges?\b(?! attenante)/.test(sl(x.extrait).replace(/-/g, ' ')) || /^[^.]{0,40}\bgrange en pierre/i.test(x.extrait || '')) { non('grange nue'); continue; } if (x.liens && !bonLieu(x)) { non('commune incertaine'); continue; }
    const total = p + ensus + (t ?? 0); if (total > PLAFOND - (t == null ? 15000 : 0)) { non('trop cher avec travaux'); continue; }
    if (!['terrain', 'dependance'].every(k => e[k] === 'oui') || !['oui', 'partiel'].includes(e.espace) || CLES.some(k => e[k] === 'non') || !x.faits.surface || x.faits.brute) { non(e.terrain !== 'oui' ? 'terrain' : e.dependance !== 'oui' ? 'dépendance' : 'autre critère'); continue; }
    const ok = CLES.filter(k => e[k] === 'oui').length, demander = CLES.filter(k => e[k] === 'inconnu'); if (ok < 4) { non('trop de points inconnus'); continue; }
    bons.push({ ...x, reve: { total, travaux: t, ok, sur: CLES.length, demander } });
  }
  bons.sort((a, b) => (b.reve.ok + (b.reve.travaux != null)) - (a.reve.ok + (a.reve.travaux != null)) || b.note - a.note || a.reve.total - b.reve.total);
  // Pas dix fois le même coin de France : quatre maisons au plus par département tant qu'il y a du choix.
  const parDep = {}, un = [], reste = []; for (const x of bons) ((parDep[x.dep] = (parDep[x.dep] || 0) + 1) <= 4 ? un : reste).push(x);
  return [...un, ...reste].slice(0, n);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === 'preparer') {
    const c = lire('config.json'); fs.mkdirSync('reve/donnees', { recursive: true }); fs.mkdirSync('reve/site/data', { recursive: true });
    Object.assign(c.criteres, { prixMax: PLAFOND, budgetTotalMax: PLAFOND, travauxMax: 60000 }); c.reve = true; c.departements = (process.argv[3] || DEPS.join(',')).split(','); c.departementsVoisins = [];
    fs.writeFileSync('reve/config.json', JSON.stringify(c)); console.log('Sources :', sources(c.departements).length);
  } else {
    const L = fs.readdirSync('reve/site/data/f').flatMap(f => Object.values(lire('reve/site/data/f/' + f))), B = lire('reve/donnees/base.json'), CP = {}, R = rever(L, 40, CP), S = Object.values(B.sante).filter(s => s.ok);
    console.log(CP); console.log('Analysées', L.length, 'retenues', R.length, R.map(x => `${x.commune} (${x.dep}) ${x.couts.prix}+${x.reve.travaux} ${x.reve.ok}/7`).join(' ; '));
    // Une liste relue à la main reste maîtresse : le robot retire les maisons vendues ou devenues trop chères, il n'ajoute rien sans relecture.
    const V = fs.existsSync('site/reve.json') ? lire('site/reve.json') : null;
    if (V?.relues) { const G = V.maisons.filter(x => { const A = x.liens.map(l => B.annonces[l.url]).filter(Boolean); if (!A.length) return true; const o = A.filter(a => !a.retiree); return o.length && Math.min(...o.map(a => a.prix || 1e9)) <= x.couts.prix; }); console.log('Relues gardées', G.length, 'sur', V.maisons.length); fs.writeFileSync('site/reve.json', JSON.stringify({ ...V, maisons: G })); process.exit(0); }
    if (!R.length) { console.error('Aucune maison de rêve trouvée : la liste précédente est gardée.'); process.exit(0); }
    fs.writeFileSync('site/reve.json', JSON.stringify({ maj: new Date().toISOString(), plafond: PLAFOND, lues: Object.values(B.annonces).filter(a => !a.retiree).length, departements: new Set(S.map(s => s.dep)).size, maisons: R }));
  }
}
