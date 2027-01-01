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
