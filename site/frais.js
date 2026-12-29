// Frais d'agence : compris dans le prix affiché, à ajouter, ou non précisés. Jamais supposé : chaque réponse garde la phrase de l'annonce.
const nb = x => { const v = +String(x || '').replace(/[.,]0+(?=\D*$)/, '').replace(/\D/g, ''); return v >= 5000 && v < 2e6 ? v : 0; };
const N = String.raw`(\d{1,3}(?:[ .]\d{3})+(?:[.,]0+)?|\d{4,7}(?:[.,]0+)?)`, EUR = String.raw` ?(?:€|euros?|eur|\?)?`;
export function honorairesDe(texte, prix) {
  const t = String(texte || '').replace(/[\s\u00a0\u202f]+/g, ' ').replace(/[’]/g, "'"), m = re => t.match(new RegExp(re, 'i')), ph = x => { if (!x) return ''; const i = Math.max(0, x.index - 30), s = t.slice(i, x.index + x[0].length + 70); return (i ? '…' : '') + s.replace(/^\S* /, '').slice(0, 190).trim() + '…'; };
  const non = m("charge de l'acqu[eé]reur ?: ?non"), ven = non || m("(?:honoraires?|frais d'agence|commission)[^.;]{0,45}charge ?(?:du |des |de |: ?|de ?: ?)*vendeurs?"), acq = !non && m("(?:honoraires?|frais d'agence)[^;]{0,95}charge ?(?:de l'|des |du |de ?: ?|: ?)*(?:acqu[eé]reurs?|acheteurs?)|charge (?:de l'|des |du )?(?:acqu[eé]reurs?|acheteurs?)[^;]{0,40}honoraires?");
  const hors = m(`(?:prix )?(?:de vente )?hors (?:honoraires|frais)(?: d'agence)?[^0-9%]{0,18}${N}`) || m(`${N}${EUR} ?\\(?hors (?:honoraires|frais d'agence)`) || m(`${N}${EUR} ?net vendeur`) || m(`net vendeur(?: de)? ?:? ?${N}`), net = nb(hors?.[1]);
  const inc = m("honoraires?(?: d'agence| agence)?[^.;]{0,28}(?:inclus|compris)|(?:inclus|compris|comprenant|comprend)[^.;]{0,14} (?:les )?(?:honoraires|frais d'agence)|frais d'agence (?:inclus|compris)|\\b(?:FAI|HAI)\\b|dont [^.;]{0,24}honoraires");
  const pc = t.match(/(\d{1,2}(?:[.,]\d{1,2})?) ?% ?(?:d'honoraires|honoraires|(?:TTC )?(?:[aà] la )?charge (?:de l'|des )?(?:acqu|achet)|(?:TTC )?du prix)/i) || t.match(/honoraires[^0-9%]{0,70}(\d{1,2}(?:[.,]\d{1,2})?) ?%/i), pct = pc ? +pc[1].replace(',', '.') : 0;
  const mt = t.match(/(?<!hors )(?:honoraires?|frais d'agence)[^0-9%]{0,45}(\d{1,2}[ .]?\d{3})(?:[.,]\d\d)? ?(?:€|euros?)/i), brut = mt ? +mt[1].replace(/\D/g, '') : 0;
  const bon = v => prix && v >= 500 && v <= prix * .35 ? Math.round(v) : 0, qui = ven ? 'vendeur' : acq ? 'acquereur' : null, o = { qui, etat: 'inconnu', preuve: '' };
  if (net && prix && net >= prix * .995 && !ven) { const v = bon(brut) || bon(pct > 0 && pct < 35 ? prix * pct / 100 : 0); return { ...o, etat: 'ensus', ...(v ? { montant: v } : {}), preuve: ph(hors) }; }
  if (net && prix && net < prix * .995 && net > prix * .65 && !ven) return { ...o, etat: 'compris', montant: prix - net, preuve: ph(hors) };
  if (ven) return { ...o, etat: 'compris', preuve: ph(ven === non ? non : ven) };
  if (inc) return { ...o, etat: 'compris', ...(acq && bon(brut) ? { montant: bon(brut) } : {}), preuve: ph(inc) };
  if (acq) return { ...o, etat: 'apreciser', ...(bon(brut) ? { montant: bon(brut) } : {}), preuve: ph(acq) };
  return o;
}
export const questionFrais = f => f.etat === 'ensus' ? 'Les frais d\'agence s\'ajoutent au prix affiché : quel est le montant exact, et le prix total à payer ?' : f.etat === 'apreciser' ? 'Les frais d\'agence sont à notre charge : sont-ils déjà dans le prix affiché, et combien coûtent-ils ?' : f.etat === 'inconnu' ? 'Le prix affiché comprend-il les frais d\'agence ? Qui les paie, et combien ?' : '';
