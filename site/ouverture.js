// L'ouverture : la maison au bord du lac, en été. On glisse sur l'eau, on remonte l'allée, la porte s'ouvre, on entre, et la vallée s'offre derrière la baie. Puis la même maison, un peu floue, devient le fond de l'accueil. Aucun animal, aucune fleur sur la porte, aucun feu : voir ERREURS.md avant d'y toucher.
(function () {
  var FILM = 1, o = document.getElementById('ouv'), R = document.documentElement, n = innerWidth > innerHeight ? 'l' : 'p', app = 0, fini = 0, vu, debut = performance.now(), lance = 0, bout = 0, V = null, doux = !!window.LEGER || matchMedia('(prefers-reduced-motion:reduce)').matches, h = new Date().getHours();
  try { vu = sessionStorage.getItem('ouv'); sessionStorage.setItem('ouv', 1); } catch (e) { }
  var A = document.getElementById('avantouv'); if (A) A.remove();
  R.dataset.h = h < 6 || h >= 21 ? 'nuit' : h < 10 ? 'matin' : h < 18 ? 'jour' : 'soir';
  var D = document.createElement('div'); D.id = 'decor'; document.body.after(D);
  window.DECOR = { relance: function () { } };
  function finir() { if (!o || fini) return; fini = 1; R.classList.add('pose'); R.classList.remove('film'); o.classList.add('ouvfin'); setTimeout(function () { if (V) { V.pause(); V.removeAttribute('src'); V.load(); if (V.u) URL.revokeObjectURL(V.u); V = null; } o.remove(); o = null; R.classList.remove('pose'); }, 1000); }
  function voir() { if (app && bout) finir(); }
  window.pret = function () { app = 1; voir(); };
  if (vu || doux) { bout = 1; o.classList.add('vite'); setTimeout(function () { app = 1; voir(); }, 12000); return; }
  R.classList.add('film');
  // L'image de départ est nette et déjà là. Si le film tarde ou si le téléphone le refuse, on avance doucement sur elle et on entre sans attendre.
  function sans() { if (lance || bout) return; lance = 1; o.classList.add('ouvav'); setTimeout(function () { bout = 1; voir(); }, 1100); }
  setTimeout(sans, FILM ? 2600 : 500); setTimeout(function () { bout = 1; voir(); }, 7500); setTimeout(function () { app = bout = 1; voir(); }, 12000);
  if (FILM) fetch('jeux/m/campagne' + FILM + '-' + n + '.mp4').then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
    if (lance || bout) return; V = document.createElement('video'); V.muted = V.defaultMuted = V.playsInline = true; V.setAttribute('muted', ''); V.setAttribute('playsinline', ''); V.preload = 'auto'; V.u = URL.createObjectURL(b); V.src = V.u;
    V.onplaying = function () { if (lance) { V && V.pause(); return; } lance = 1; V.classList.add('la'); }; V.onended = function () { bout = 1; voir(); }; V.ontimeupdate = function () { if (V && app && V.duration && V.currentTime > V.duration - .28) { bout = 1; voir(); } }; V.onerror = sans; o.append(V); var p = V.play(); if (p) p.catch(sans);
  }).catch(sans);
  o.onclick = function () { if (app) { bout = 1; voir(); } };
})();
