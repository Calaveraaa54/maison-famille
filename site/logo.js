// Le logo de la famille : la vraie porte de la maison, et le lama qui surveille. Il vit doucement ; quand on touche, la porte s'ouvre et il s'avance.
const N = 144, COL = 12, VIE = 60, TOUT = 84, calme = matchMedia('(prefers-reduced-motion:reduce)'); let planche = null, prete = 0;
const charger = () => planche || (planche = new Promise((ok, ko) => { const i = new Image(); i.decoding = 'async'; i.onload = () => i.decode().catch(() => { }).then(() => { prete = i; ok(i); }); i.onerror = ko; i.src = 'jeux/m/logo-vivant.webp'; }));
export function vivre(z) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = N; let vu = 0, tour = 0, der = 0, ouvre = 0, im = -1;
  const pose = n => { if (n === im || !prete) return; im = n; g.drawImage(prete, n % COL * N, Math.floor(n / COL) * N, N, N, 0, 0, N, N); };
  const image = t => { tour = 0; if (!prete || document.hidden || !z.offsetParent || !vu && !ouvre) return; if (t - der >= (ouvre ? 15 : 60)) { der = t; if (ouvre) { const u = (t - ouvre) / 1000, k = u < .62 ? u / .62 : u < 1.5 ? 1 : 1 - (u - 1.5) / .7; if (k <= 0) { ouvre = 0; } else pose(VIE + Math.round(k * (TOUT - VIE - 1))); } if (!ouvre) pose(Math.floor(t / 66) % VIE); } tour = requestAnimationFrame(image); };
  const va = () => { if (!tour && !calme.matches) tour = requestAnimationFrame(image); };
  charger().then(() => { pose(8); z.querySelector('img')?.after(c); requestAnimationFrame(() => c.classList.add('la')); va(); }).catch(() => { });
  new IntersectionObserver(L => { vu = L.at(-1).isIntersecting; va(); }).observe(z); document.addEventListener('visibilitychange', va);
  return { ouvrir(d = 0) { if (calme.matches) return; ouvre = performance.now() - d; va(); } };
}
// Les emblèmes : un trait fin, la même main pour tous. La maison et sa porte allumée, la cloche du repas, le dé et le pion.
const S = (d, c = '') => `<svg class="embs ${c}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const EMB = {
  maison: S('<path d="M6 23 24 8.500 42 23"/><path d="M33.500 15.500V9.500h4v9.300"/><path d="M10.500 20v19.500h27V20"/><path class="lum" d="M19.500 39.500V30a4.500 4.500 0 0 1 9 0v9.500"/><path d="M24 20.200c-1-1.500-3.400-1-3.400.9 0 1.500 1.900 2.700 3.400 3.800 1.500-1.100 3.400-2.300 3.400-3.800 0-1.900-2.400-2.400-3.400-.9z"/>'),
  table: S('<path d="M8 34a16 16 0 0 1 32 0z"/><path d="M4.500 34h39"/><path d="M11 39.500h26"/><circle cx="24" cy="15.500" r="2.400"/><path class="lum" d="M14.500 29.500a10 10 0 0 1 6.500-6.700"/><path d="M19 9.500c-1.600-1.700 1.400-2.700 0-4.500M29 9.500c-1.600-1.700 1.400-2.700 0-4.500"/>'),
  jeux: S('<rect x="7" y="17" width="23" height="23" rx="6" transform="rotate(-10 18.500 28.500)"/><circle class="pl" cx="14.300" cy="25.300" r="1.700"/><circle class="pl" cx="18.600" cy="28.600" r="1.700"/><circle class="pl" cx="22.900" cy="31.900" r="1.700"/><path class="lum" d="M31 38.500h11.500c0-3.500-1.700-5.500-3-9.500h-5.500"/><circle cx="36.700" cy="23.500" r="4.700"/>')
};
// La pastille de l'en-tête : l'emblème de la maison sur l'émail vert de la porte.
export const PASTILLE = `<span class="embp">${EMB.maison}</span>`;
