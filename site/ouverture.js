// L'ouverture : on glisse sur le lac, le lama nous regarde, la porte s'ouvre, on entre et on s'arrête devant le feu. Cette pièce est le fond de l'accueil : les rubriques viennent s'y poser, sans coupure ni fondu.
(function () {
  var o = document.getElementById('ouv'), V = o.querySelector('video'), D = o.firstChild, R = document.documentElement, n = innerHeight > innerWidth ? 'p' : 'l', app = 0, film = 0, joue = 0, fini = 0, vu;
  try { vu = sessionStorage.getItem('ouv'); sessionStorage.setItem('ouv', 1); } catch (e) { }
  function ote() { if (o) { o.remove(); o = null; R.classList.remove('film', 'pose'); } }
  R.append(o); o.className = 'film';
  function poser() { if (!o || fini || !app || !film) return; fini = 1; R.classList.add('pose'); setTimeout(ote, 1250); }
  window.pret = function () { app = 1; poser(); };
  if (vu || matchMedia('(prefers-reduced-motion:reduce)').matches) { R.classList.add('film'); V.remove(); o.lastChild.remove(); window.pret = function () { ote(); }; setTimeout(function () { window.pret(); }, 7000); return; }
  R.classList.add('film'); V.poster = 'jeux/m/lac-' + n + '.webp'; V.src = 'jeux/m/lac-' + n + '.mp4';
  function arrive() { film = 1; poser(); }
  function suit() { if (!o || film) return; if (V.duration && V.currentTime > V.duration - .34) return arrive(); requestAnimationFrame(suit); }
  V.onplaying = function () { if (!joue) { joue = 1; o.classList.add('v'); suit(); } }; V.onended = arrive; V.onerror = arrive;
  var q = V.play(); q && q.catch && q.catch(function () { V.remove(); setTimeout(arrive, 500); }); setTimeout(function () { joue || arrive(); }, 3500); setTimeout(function () { film = app = 1; poser(); }, 14000); o.onclick = function () { arrive(); };
})();
