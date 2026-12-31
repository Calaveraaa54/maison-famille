// Entrer quelque part : une petite scène, jamais la même deux fois de suite. Et pendant qu'un jeu se prépare, sa propre scène, toujours en mouvement.
const calme = matchMedia('(prefers-reduced-motion:reduce)'), e = (c, k = '', s = '') => `<i class="sce ${k}"${s ? ` style="${s}"` : ''}>${c}</i>`, pluie = (L, n = 14) => Array.from({ length: n }, (_, k) => e(L[k % L.length], 'pl', `--x:${(k * 37 + 9) % 94}%;--d:${(k * 71 % 260)}ms;--r:${(k * 97 % 240) - 120}deg;--t:${38 + k * 29 % 34}px`)).join('');
const S = {
  maisons: { fond: 'linear-gradient(160deg,#17817b,#0b4a48)', L: [
    () => `<div class="cle">${e('🔑', 'k')}<span class="ser"></span></div><div class="vant g"></div><div class="vant d"></div>${e('🏡', 'fin')}`,
    () => `<div class="chan">${e('🧱', 'b1')}${e('🧱', 'b2')}${e('🧱', 'b3')}${e('🔨', 'm')}</div>${e('🏠', 'fin tard')}${pluie(['✨'], 7)}`,
    () => `${e('🚚', 'cam')}${pluie(['📦', '🪴', '🛋️', '🖼️'], 12)}${e('🏡', 'fin tard')}`,
    () => `<div class="sonn">${e('🚪', 'p')}${e('✊', 'c')}</div>${e('🏡', 'fin tard')}`] },
  courses: { fond: 'linear-gradient(160deg,#ff8b3d,#e2452c)', L: [
    () => `${e('🛒', 'cad')}${pluie(['🍅', '🥕', '🧀', '🥖', '🍌', '🥬'], 16)}`,
    () => `${e('🛍️', 'sac')}${['🍌', '🍌', '🍅', '🥖', '🍋', '🥦'].map((c, k) => e(c, 'jet', `--a:${(k - 2.5) * 26}deg;--d:${k * 45}ms`)).join('')}`,
    () => `${e('🍳', 'poe')}${e('🥞', 'cre')}${pluie(['🧂', '🌿', '🧄'], 8)}`,
    () => `${e('🍲', 'poe')}${['🥕', '🧅', '🍗', '🥔', '🌶️', '🍅'].map((c, k) => e(c, 'plouf', `--x:${20 + k * 11}%;--d:${k * 70}ms`)).join('')}`] },
  jeux: { fond: 'linear-gradient(160deg,#6b3df5,#2b1373)', L: [
    () => `${e('🎲', 'de')}${e('🎲', 'de d2')}${pluie(['⭐', '✨'], 9)}`,
    () => `${e('🕹️', 'man')}${['👾', '🚀', '💥', '⭐', '🏆', '👻'].map((c, k) => e(c, 'jet', `--a:${(k - 2.5) * 27}deg;--d:${k * 45}ms`)).join('')}`,
    () => `<div class="car">${['♠️', '♥️', '♣️', '♦️', '🃏'].map((c, k) => `<b style="--k:${k}">${e(c)}</b>`).join('')}</div>`,
    () => `${e('🎳', 'boul')}${pluie(['🎉', '🎊', '🏆'], 12)}`] } };
const der = {}; let occ = 0;
export function entrer(app, z, changer) {
  const s = S[app]; if (!s || calme.matches || occ) return changer(); occ = 1; let k; do k = Math.floor(Math.random() * s.L.length); while (k === der[app]); der[app] = k; const r = z.getBoundingClientRect(), d = document.createElement('div'); d.className = 'scn s-' + app; d.style.cssText = `--fx:${r.left + r.width / 2}px;--fy:${r.top + r.height / 2}px;background:${s.fond}`; d.innerHTML = `<div>${s.L[k]()}</div>`; document.body.append(d);
  let fait = 0; const ch = () => { if (fait) return; fait = 1; try { changer(); } catch (x) { console.error(x); } }; setTimeout(ch, 330); setTimeout(() => { d.classList.add('ouvre'); setTimeout(() => { d.remove(); occ = 0; }, 420); }, 880);
}
// ---- Pendant qu'un jeu se prépare ----
const G = {
  survie: ['La nuit des relous', 'linear-gradient(#1c1440,#4b1f5e 55%,#a0442f)', `<div class="lune"></div><div class="col"></div>${['🧟', '🧟‍♀️', '🧟‍♂️', '🧟', '🧟‍♀️'].map((c, k) => e(c, 'march', `--d:${-k * 1.05}s;--t:${58 + k % 3 * 10}px`)).join('')}${e('🔦', 'lam')}`, ['Ils arrivent toujours de dehors. Garde le dos libre.', 'Trois cartes de la même famille, et ta spécialité s\'éveille.', 'Un copain au sol ? Reste près de lui, il se relève.', 'Les coffres sont loin exprès.']],
  caddie: ['Caddie infernal', 'linear-gradient(#ffb03b,#ef5a2a)', `<div class="rou"></div>${e('🛒', 'fon')}${['🧱', '🥫', '🧱', '🍾', '🥚'].map((c, k) => e(c, 'obs', `--d:${-k * .42}s`)).join('')}`, ['Glisse deux fois, tu passes deux allées.', 'Glisse vers le bas en l\'air : tu retombes tout de suite.', 'Un mur de promos, ça se saute.']],
  cavale: ['Poulet en cavale', 'linear-gradient(#7fd0ff,#d8f3a6 62%,#6fb53f 62%)', `${e('🐔', 'pou')}${e('🏃', 'cou')}${['🪶', '🪶', '🥚', '🪶'].map((c, k) => e(c, 'plum', `--d:${-k * .35}s`)).join('')}`, ['Le poulet tourne toujours du côté où tu ne regardes pas.', 'Plonge au dernier moment, pas avant.']],
  pizza: ['La dernière part', 'radial-gradient(#ffe2a8,#f0a13c)', `${e('🍕', 'piz')}${['🫒', '🍅', '🧀', '🌿', '🍄'].map((c, k) => e(c, 'orb', `--k:${k}`)).join('')}`, ['Une part disparaît. Ne sois pas dessus.', 'Pousse les autres, c\'est de famille.']],
  pile: ['Haute vaisselle', 'linear-gradient(#bfe6ff,#f2fbff)', `<div class="pil">${Array.from({ length: 7 }, (_, k) => `<b style="--k:${k}"></b>`).join('')}</div>`, ['Pose l\'assiette quand elle passe au milieu.', 'Trois parfaites de suite, la pile se redresse.']],
  teint: ['Ton sur ton', 'linear-gradient(100deg,#2b4fd6 0 26%,#ee3a9d 26% 50%,#ff8a2b 50% 74%,#58b63c 74%)', `${e('🦎', 'cam2')}`, ['La lumière change la couleur : rapproche toi d\'une fenêtre.', 'Quinze secondes. Regarde autour de toi, pas l\'écran.']] };
export function attente(k) { const [n, f, x, T] = G[k] || G.survie; return `<div class="scj j-${k}" style="background:${f}"><div class="scz" aria-hidden="true">${x}</div><div class="sct"><h2>${n}</h2><p>${T[Math.floor(Math.random() * T.length)]}</p><i></i></div></div>`; }
