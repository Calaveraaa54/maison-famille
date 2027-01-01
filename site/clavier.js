// Le clavier du téléphone, une seule fois pour toute l'application. Il donne à la page : --ph (hauteur vraiment visible), --py (décalage de l'iPhone) et la classe « kb » pendant qu'on écrit.
// L'iPhone ment de deux façons : il pousse la page vers le haut quand le clavier s'ouvre, et garde parfois la petite hauteur quand il se ferme. Les deux sont corrigés ici. Lire ERREURS.md.
const R = document.documentElement, V = window.visualViewport, iP = navigator.standalone === true && /iPhone|iPad/.test(navigator.userAgent), doigt = matchMedia('(pointer:coarse)');
const champ = e => !!e && (e.matches?.('textarea,[contenteditable=true]') || e.matches?.('input') && !/^(checkbox|radio|range|file|button|submit|color|date|time)$/.test(e.type));
let L0 = innerWidth, H0 = innerHeight, ouvert = false, prevu = 0, dernier = 0; const suivi = new Set(); try { dernier = +localStorage.getItem('clavH' + L0) || 0; } catch { }
const debout = () => innerHeight > innerWidth || screen.height > screen.width && innerWidth < 700, plein = () => iP && debout() && innerWidth === screen.width ? Math.max(screen.height, screen.width) : Math.max(H0, innerHeight);
function mesurer() {
  if (innerWidth !== L0) { L0 = innerWidth; H0 = innerHeight; } const f = champ(document.activeElement), h = V ? V.height : innerHeight, zoom = V && V.scale > 1.05; if (!f && !ouvert) H0 = innerHeight; else H0 = Math.max(H0, innerHeight);
  const vrai = f && doigt.matches && !zoom && plein() - h > 130, o = vrai || prevu > performance.now(), ph = Math.round(o ? vrai ? h : dernier : iP && debout() ? plein() : innerHeight), py = o && V ? Math.round(V.offsetTop) : 0;
  if (vrai && ph !== dernier) { dernier = ph; try { localStorage.setItem('clavH' + L0, ph); } catch { } }
  R.style.setProperty('--ph', ph + 'px'); R.style.setProperty('--py', py + 'px'); if (o !== ouvert) { ouvert = o; R.classList.toggle('kb', o); R.classList.toggle('kbf', !o); if (!o) guerir(); } for (const x of suivi) x(o, ph, py);
}
// Fermeture : on remet la page à sa place, et si l'iPhone a gardé l'ancienne hauteur, on l'oblige à remesurer.
function guerir() { for (const t of [60, 200, 420, 800]) setTimeout(() => { if (champ(document.activeElement)) return; if (V && V.offsetTop > 1) { scrollTo(scrollX, scrollY + 1); scrollTo(scrollX, Math.max(0, scrollY - 1)); } if (iP && t === 420 && H0 - innerHeight > 4) { const S = [...document.querySelectorAll('.cvl,dialog[open],dialog[open] *')].filter(e => e.scrollTop > 0).map(e => [e, e.scrollTop]), y = scrollY; document.body.style.display = 'none'; void document.body.offsetHeight; document.body.style.display = ''; scrollTo(0, y); for (const [e, k] of S) e.scrollTop = k; } window.mesurer?.(); mesurer(); }, t); }
for (const x of ['resize', 'scroll']) V?.addEventListener(x, mesurer); addEventListener('resize', mesurer); addEventListener('orientationchange', () => setTimeout(mesurer, 350));
addEventListener('focusin', e => { if (!champ(e.target)) return; for (const t of [0, 120, 320, 600]) setTimeout(mesurer, t); }); addEventListener('focusout', () => { prevu = 0; for (const t of [30, 160, 380]) setTimeout(mesurer, t); });
// Dès que le doigt touche la zone, la place du clavier est déjà faite : l'iPhone n'a plus rien à pousser.
addEventListener('pointerdown', e => { const z = e.target.closest?.('[data-kb]'); if (z && dernier && doigt.matches && document.activeElement !== z && !ouvert) { prevu = performance.now() + 900; setTimeout(mesurer, 950); mesurer(); } }, true);
export const suivre = f => { suivi.add(f); mesurer(); return () => suivi.delete(f); }; export const visible = () => ouvert; mesurer();
