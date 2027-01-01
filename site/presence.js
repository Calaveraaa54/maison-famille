// Qui est là, et ce qu'il fait : chaque téléphone ouvert donne un petit signe de vie, effacé dès qu'on part. Rien n'est gardé.
const DIT = { a: () => 'est sur l\'accueil', m: () => 'regarde des maisons', f: x => x ? `regarde une maison à ${x}` : 'regarde une maison', d: () => 'est dans les discussions', t: () => 'choisit ce qu\'on mange', c: () => 'prépare les courses', j: () => 'choisit un jeu', g: x => x ? `joue à ${x}` : 'joue', r: () => 'rêve devant des châteaux' };
export function creerPresence(o) {
  const pre = 'tr-pr-', vus = new Map(); let der = '', quand = 0, parti = 1;
  // Un signe toutes les vingt secondes, et tout de suite quand on change de page.
  function battre() { const k = o.moi(); if (!k || !o.partage()) return; if (document.hidden) { if (!parti) { parti = 1; der = ''; o.tracer(pre + k, null); } return; } const x = o.ou(), n = Date.now(); if (x === der && n - quand < 2e4) return; der = x; quand = n; parti = 0; o.tracer(pre + k, n + '|' + x); }
  setInterval(battre, 2500); document.addEventListener('visibilitychange', battre); addEventListener('pagehide', () => { const k = o.moi(); if (k && !parti) { parti = 1; der = ''; o.tracer(pre + k, null); } });
  let sig = ''; const la = () => o.qui().filter(k => k !== o.moi() && vus.has(k) && Date.now() - vus.get(k).r < 55e3).map(k => ({ k, ...vus.get(k) })), rafraichir = () => { const s = la().map(x => x.k + x.c + x.a).join(); if (s !== sig) { sig = s; o.rafraichir(); } }; setInterval(rafraichir, 5000);
  let lu1 = 0; const API = { battre, la, relire() { if (lu1) return; lu1 = 1; for (const k of o.qui()) if (typeof o.trait(pre + k) === 'string') API.trait(pre + k); battre(); }, trait(id) { if (!id.startsWith(pre)) return false; const k = id.slice(pre.length), v = o.trait(id); if (k === o.moi()) return true; const [t, c, ...a] = String(v || '').split('|'); if (typeof v !== 'string' || Math.abs(Date.now() - +t) > 12e4 || !DIT[c]) vus.delete(k); else vus.set(k, { r: Date.now(), c, a: a.join('|').slice(0, 60) }); rafraichir(); return true; },
    html() { const L = la(); return !L.length ? '' : `<div class="pres" role="status" aria-label="En ce moment">${L.map(x => `<button data-pres="${o.h(x.k)}"><span class="pav0">${o.av(x.k, 34)}<i></i></span><span><b>${o.h(o.nomDe(x.k))}</b> ${o.h(DIT[x.c](x.a))}</span></button>`).join('')}</div>`; } };
  return API;
}
