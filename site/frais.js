// Frais d'agence : compris dans le prix affiché, à ajouter, ou non précisés. Jamais supposé : chaque réponse garde la phrase de l'annonce.
const nb = x => { const v = +String(x || '').replace(/[.,]0+(?=\D*$)/, '').replace(/\D/g, ''); return v >= 5000 && v < 2e6 ? v : 0; };
const N = String.raw`(\d{1,3}(?:[ .]\d{3})+(?:[.,]0+)?|\d{4,7}(?:[.,]0+)?)`, EUR = String.raw` ?(?:€|euros?|eur|\?)?`;
export function honorairesDe(texte, prix) {
  const t = String(texte || '').replace(/[\s\u00a0\u202f]+/g, ' ').replace(/[’]/g, "'"), m = re => t.match(new RegExp(re, 'i')), ph = x => { if (!x) return ''; const i = Math.max(0, x.index - 30), s = t.slice(i, x.index + x[0].length + 70); return (i ? '…' : '') + s.replace(/^\S* /, '').slice(0, 190).trim() + '…'; };
  const non = m("charge de l'acqu[eé]reur ?: ?non"), ven = non || m("(?:honoraires?|frais d'agence|commission)[^.;]{0,45}charge ?(?:du |des |de |: ?|de ?: ?)*vendeurs?"), acq = !non && m("(?:honoraires?|frais d'agence)[^;]{0,95}charge ?(?:de l'|des |du |de ?: ?|: ?)*(?:acqu[eé]reurs?|acheteurs?)|charge (?:de l'|des |du )?(?:acqu[eé]reurs?|acheteurs?)[^;]{0,40}honoraires?");
  const hors = m(`(?:prix )?(?:de vente )?hors (?:honoraires|frais)(?: d'agence)?[^0-9%]{0,18}${N}`) || m(`${N}${EUR} ?\\(?hors (?:honoraires|frais d'agence)`) || m(`${N}${EUR} ?net vendeur`) || m(`net vendeur(?: de)? ?:? ?${N}`), net = nb(hors?.[1]);
  const inc = m("honoraires?(?: d'agence| agence)?[^.;]{0,28}(?:inclus|compris)|(?:inclus|compris|comprenant|comprend)[^.;]{0,14} (?:les )?(?:honoraires|frais d'agence)|frais d'agence (?:inclus|compris)|\\b(?:FAI|HAI)\\b|dont [^.;]{0,24}honoraires");
  // Le pourcentage : écrit juste avant ou juste après le mot « honoraires ». Une consommation, une baisse ou une rentabilité ne compte pas.
  const PC = String.raw`(\d{1,2}(?:[.,]\d{1,2})?) ?%`, pc = m(`(?:honoraires?|frais d'agence|commission)[^%€;]{0,110}?${PC}`) || m(`${PC} ?(?:TTC|HT)? ?(?:(?:d')?honoraires|de frais d'agence|(?:[aà] la )?charge (?:de l'|des )?(?:acqu|achet)|(?:du prix|de la valeur du bien|du montant)[^.;]{0,30}(?:hors|net))`), v0 = pc ? +pc[1].replace(',', '.') : 0, pct = v0 > .5 && v0 <= 35 ? v0 : 0;
  // Le montant : « honoraires : 6 500 € », « 3 000 € de frais d'agence », « honoraires charge acquéreur : 7 000 € ».
  const M = String.raw`(\d{1,2}[ .]?\d{3}|\d{3})(?:[.,]\d\d)? ?(?:€|euros?|eur\b|\?)`, mt = m(`${M}(?: ?TTC)? (?:de |d')(?:frais d'agence|honoraires)`) || m(`(?<!hors )(?<!inclus |compris )(?:honoraires?|frais d'agence)(?! (?:d'agence )?(?:inclus|compris))(?:(?!taxe|charges|prix|dpe|loyer)[^0-9%€.;]|\\([^)]{0,60}\\)){0,70}${M}`), brut = mt ? +mt[1].replace(/\D/g, '') : 0;
  const bon = v => prix && v >= Math.max(500, prix * .018) && v <= prix * .35 ? Math.round(v) : 0, qui = ven ? 'vendeur' : acq ? 'acquereur' : null, o = { qui, etat: 'inconnu', preuve: '' };
  // Le calcul, quand l'annonce donne un pourcentage. Par défaut il porte sur le prix sans l'agence, comme le veut l'affichage légal ; l'autre lecture n'est prise que si l'annonce le dit, ou si elle seule tombe sur un prix rond.
  const rond = v => Math.abs(v / 500 - Math.round(v / 500)) < .06, dedans = () => { if (!pct || !prix) return 0; const a = prix - prix / (1 + pct / 100), b = prix * pct / 100, dit = new RegExp(`%[^.;]{0,40}(?:du prix (?:de vente )?(?:ttc|total|affiche|affiché|fai|hai)|du prix de vente(?! ?(?:hors|net)))`, 'i').test(t); return dit && !rond(prix - a) || !rond(prix - a) && rond(prix - b) ? b : a; };
  const R = (etat, x, preuve, calc) => { const v = bon(x); return { ...o, etat, ...(v ? { montant: v, net: etat === 'ensus' ? prix : prix - v, ...(pct ? { pct } : {}), ...(calc ? { calcul: true } : {}) } : {}), preuve }; }, plus = /plus \d{1,2}(?:[.,]\d+)? ?%[^.;]{0,60}soit un prix total/i.test(t);
  if (net && prix && net >= prix * .995 && !ven) { const v = bon(brut); return R('ensus', v || (pct ? prix * pct / 100 : 0), ph(hors), !v && pct); }
  if (net && prix && net < prix * .995 && net > prix * .6 && !(pct && Math.abs(prix / net - 1 - pct / 100) > .04)) return { ...R('compris', prix - net, ph(hors)), qui: ven ? 'vendeur' : qui };
  const ecrit = bon(brut) && (!pct || Math.abs(brut - prix * pct / 100) < prix * .02) ? bon(brut) : 0, val = ecrit || dedans();
  if (ven) return R('compris', val, ph(ven === non ? non : ven), !ecrit && pct);
  if (inc || plus) return R('compris', val, ph(pc && !ecrit ? pc : inc || pc), !ecrit && pct);
  if (acq && val) return R('compris', val, ph(pc && !ecrit ? pc : acq), !ecrit && pct);
  if (acq) return { ...o, etat: 'apreciser', preuve: ph(acq) };
  if (val && (pc || mt)) return R('compris', val, ph(pc && !ecrit ? pc : mt), !ecrit && pct);
  return o;
}
// Une annonce déjà relevée sans montant : si la phrase gardée contient un pourcentage, le calcul se fait tout de suite.
export const affinerFrais = (f, prix) => { if (!f || f.montant || !f.preuve || !prix) return f; const g = honorairesDe(f.preuve, prix); return g.montant ? { ...f, ...g, qui: f.qui || g.qui, preuve: f.preuve } : f; };
export const questionFrais = f => f.etat === 'ensus' ? 'Les frais d\'agence s\'ajoutent au prix affiché : quel est le montant exact, et le prix total à payer ?' : f.etat === 'apreciser' ? 'Les frais d\'agence sont à notre charge : sont-ils déjà dans le prix affiché, et combien coûtent-ils ?' : f.etat === 'inconnu' ? 'Le prix affiché comprend-il les frais d\'agence ? Qui les paie, et combien ?' : '';
