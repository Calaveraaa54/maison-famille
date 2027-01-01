// Ordre au hasard, différent à chaque visite, sans deux annonces de suite de la même source, du même village ou du même niveau de prix.
// Les mieux notées, les nouvelles et celles qu'on n'a jamais ouvertes ont plus de chances de sortir en premier. Même graine = même ordre : la page ne bouge pas pendant qu'on lit.
const h32 = s => { let h = 2166136261; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const surLbc = a => !!a.lbc || a.o?.par === 'leboncoin' || (a.liens || []).some(l => /(^|\.)leboncoin\.fr$/.test((String(l.url).match(/^https?:\/\/([^/]+)/) || [])[1] || ''));
export const source = a => { if (surLbc(a)) return 'leboncoin.fr'; if (a.o) return 'famille'; try { return new URL(a.liens[0].url).host.replace(/^www\./, ''); } catch { return '?'; } };
export const tranche = a => { const p = a.couts?.prix; return !p ? -1 : p < 60000 ? 0 : p < 85000 ? 1 : p < 110000 ? 2 : p < 130000 ? 3 : 4; };
export function melanger(L, graine, { vue = () => false, neuve = () => false } = {}) {
  const R = L.map(a => { const w = Math.max(.2, ((a.note || 50) - 40) / 30) * (vue(a) ? .25 : 1) * (neuve(a) ? 1.8 : 1); return { a, k: Math.pow(Math.max(1e-9, h32(graine + a.id)), 1 / w), s: source(a), p: tranche(a), v: a.commune, x: a.photos?.length || a.o?.photo ? 0 : 1 }; }).sort((x, y) => y.k - x.k), S = [];
  while (R.length) {
    const n = S.length, d1 = S[n - 1], d2 = S[n - 2]; let m = 0, best = 1e9;
    for (let k = 0; k < Math.min(R.length, 40); k++) { const r = R[k]; let c = k * .02; if (d1) { if (r.s === d1.s) c += 6; else if (d2 && r.s === d2.s) c += 2; if (r.p === d1.p) c += 1.5; for (let q = Math.max(0, n - 5); q < n; q++) if (S[q].v === r.v) c += 4; } if (r.x && n < 6) c += 5; if (c < best) { best = c; m = k; } if (!c) break; }
    // Leboncoin a sa place garantie : une annonce sur quatre, tant qu'il en reste. Sinon elles se perdent parmi des centaines d'autres.
    if (n % 4 === 1 && R[m].s !== 'leboncoin.fr' && d1.s !== 'leboncoin.fr') { let q = R.findIndex(r => r.s === 'leboncoin.fr' && !S.slice(-5).some(z => z.v === r.v)); if (q >= 0) m = q; }
    S.push(R.splice(m, 1)[0]);
  }
  return S.map(r => r.a);
}
