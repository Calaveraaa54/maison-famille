// L'ouverture : la maison au bord du lac, en été. On glisse sur l'eau, on remonte l'allée, la porte s'ouvre, on entre, et la vallée s'offre derrière la baie. Puis la même maison, un peu floue, devient le fond de l'accueil. Aucun animal, aucune fleur sur la porte, aucun feu : voir ERREURS.md avant d'y toucher.
(function () {
  var FILM = 1, DUREE = 3600, o = document.getElementById('ouv'), R = document.documentElement, n = innerWidth > innerHeight ? 'l' : 'p', app = 0, fini = 0, saute = 0, lance = 0, bout = 0, V = null, doux = !!window.LEGER || matchMedia('(prefers-reduced-motion:reduce)').matches, h = new Date().getHours();
  // L'iPhone garde la mémoire de la page même quand on ferme l'application : s'y fier faisait sauter le film à chaque ouverture (31/12, 20 h 11). On ne le saute plus qu'au retour d'une mise à jour, ou si la page vient de se recharger.
  try { var r = JSON.parse(sessionStorage.getItem('retour') || 'null'), der = +localStorage.getItem('ouvT') || 0; saute = !!(r && Date.now() - r.t < 6e4) || Date.now() - der < 3000; localStorage.setItem('ouvT', Date.now()); if (!saute) sessionStorage.removeItem('ong'); } catch (e) { }
  var A = document.getElementById('avantouv'); if (A) A.remove();
  R.dataset.h = h < 6 || h >= 21 ? 'nuit' : h < 10 ? 'matin' : h < 18 ? 'jour' : 'soir';
  var D = document.createElement('div'); D.id = 'decor'; document.body.after(D);
  window.DECOR = { relance: function () { } };
  function finir() { if (!o || fini) return; fini = 1; R.classList.add('pose'); R.classList.remove('film'); o.classList.add('ouvfin'); setTimeout(function () { if (V) { if (V.pause) V.pause(); V.removeAttribute('src'); if (V.load) V.load(); if (V.u) URL.revokeObjectURL(V.u); V = null; } o.remove(); o = null; }, 1350); setTimeout(function () { R.classList.remove('pose'); }, 1800); }
  function voir() { if (app && bout) finir(); }
  window.pret = function () { app = 1; voir(); };
  R.classList.add('film');
  setTimeout(function () { app = bout = 1; voir(); }, 12000);
  if (saute || doux) { bout = 1; o.classList.add('vite'); return; }
  // Dernier recours : ni vidéo ni images animées. On avance doucement vers la maison et on entre.
  function sans() { if (lance || bout) return; lance = 1; o.classList.add('ouvav'); setTimeout(function () { bout = 1; voir(); }, 1500); }
  function pose(b, x) { x.u = URL.createObjectURL(b); x.src = x.u; o.append(x); V = x; }
  function lire(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }); }
  // Batterie faible : l'iPhone refuse toute vidéo sans appui. Le même film existe en image animée, qu'il accepte toujours.
  var sec = 0; function secours() { if (lance || bout || sec) return; sec = 1; if (V) { V.remove(); V = null; } lire('jeux/m/campagne' + FILM + '-' + n + 'a.webp').then(function (b) { if (lance || bout) return; var x = new Image(); x.alt = ''; x.onload = function () { if (lance || bout) return; lance = 1; x.classList.add('la'); setTimeout(function () { bout = 1; voir(); }, DUREE - 150); }; x.onerror = sans; pose(b, x); }).catch(sans); }
  setTimeout(sans, 4200); setTimeout(function () { bout = 1; voir(); }, 9000);
  lire('jeux/m/campagne' + FILM + '-' + n + '.mp4').then(function (b) {
    if (lance || bout) return; var v = document.createElement('video'); v.muted = v.defaultMuted = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto';
    v.onplaying = function () { if (lance) { v.pause(); return; } lance = 1; v.classList.add('la'); }; v.onended = function () { bout = 1; voir(); }; v.ontimeupdate = function () { if (app && v.duration && v.currentTime > v.duration - .28) { bout = 1; voir(); } }; v.onerror = secours;
    pose(b, v); var p = v.play(); if (p) p.catch(secours); setTimeout(function () { if (!lance) secours(); }, 1200);
  }).catch(secours);
  o.onclick = function () { if (app) { bout = 1; voir(); } };
})();
