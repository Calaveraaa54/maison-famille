// L'ouverture : la maison au bord du lac. On glisse sur l'eau vers elle, puis elle vient se ranger dans la case « Notre maison ». Ni vidéo ni attente : une seule image nette et son relief, calculés en direct par le téléphone. Validé : campagne d'été, lac, maison de pierre. Lire ERREURS.md avant d'y toucher.
(function () {
  var RELIEF = {"p":{"W":2010,"H":4368,"f":3023.7,"fB":1440.0,"mx":0.0423,"recul":11.0,"R":[[0.995184,-0.012445,-0.097231],[-0.098024,-0.126345,-0.987131],[-0.0,0.991908,-0.126957]],"haut":0.4,"part":1.5,"parh":0.7,"cy":0.5,"lat":0},"l":{"W":3636,"H":2046,"f":3029.4,"fB":1440.0,"mx":0.0423,"recul":11.0,"R":[[0.995184,-0.012445,-0.097231],[-0.098024,-0.126345,-0.987131],[-0.0,0.991908,-0.126957]],"haut":0.4,"part":0.84,"parh":1.5,"cy":0.5,"lat":0},"c":{"mx":0.07824}};
  var o = document.getElementById('ouv'), R = document.documentElement, app = 0, fini = 0, saute = 0, h = new Date().getHours(), doux = !!window.LEGER || matchMedia('(prefers-reduced-motion:reduce)').matches, T0 = 0, prete = 0, G = null, DM = 0, fin0 = 1, m0 = 0, lent = 16, nim = 0, gros = 0;
  // L'iPhone garde la mémoire de la page même application fermée : on ne saute l'ouverture qu'au retour d'une mise à jour, ou si la page vient de se recharger.
  try { var r = JSON.parse(sessionStorage.getItem('retour') || 'null'), der = +localStorage.getItem('ouvT') || 0; saute = !!(r && Date.now() - r.t < 6e4) || Date.now() - der < 3000; localStorage.setItem('ouvT', Date.now()); if (!saute) sessionStorage.removeItem('ong'); } catch (e) { }
  var A = document.getElementById('avantouv'); if (A) A.remove();
  var H = R.dataset.h = window.HEURE || (h < 6 || h >= 21 ? 'nuit' : h < 10 ? 'matin' : h < 18 ? 'jour' : 'soir'), n = innerWidth > innerHeight ? 'l' : 'p';
  var D = document.createElement('div'); D.id = 'decor'; document.body.after(D);
  window.DECOR = { relance: function () { } };
  function oter() { window.OUVFIN = Date.now(); if (o) { o.remove(); o = null; } R.classList.remove('film'); setTimeout(function () { R.classList.remove('pose', 'pose0'); }, 900); if (G) { var x = G.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); G = null; } }
  function fondu() { if (!o || fini) return; fini = 1; R.classList.add('pose'); R.classList.remove('film'); o.classList.add('ouvfin'); setTimeout(oter, 700); }
  window.pret = function () { app = 1; if (saute || doux || !prete && performance.now() > 2500) fondu(); };
  R.classList.add('film'); setTimeout(function () { app = 1; fondu(); }, 12000);
  if (saute || doux) { o.classList.add('vite'); if (saute) o.style.background = 'none'; return; } // après une mise à jour, on garde le fond de l'accueil : rien ne clignote
  o.onclick = function () { if (app) DM = DM || performance.now(); };
  // ---- Le relief ----
  var P = RELIEF[n], c = document.createElement('canvas'), g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  function sans() { prete = 0; setTimeout(function f() { if (app) fondu(); else setTimeout(f, 80); }, 700); }
  if (!g) return sans();
  var FS = 'precision highp float;uniform sampler2D a,z,b,y;uniform vec2 S,W;uniform vec4 V,Q;uniform vec3 C,X,Y,N,K;uniform float F,M,Mb,mb,vh,t,rd,op,he;' +
    'float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}' +
    'vec2 uv(vec3 p){return vec2(p.x/p.z*F/W.x+.5,.5-p.y/p.z*F/W.y);}float pr(vec2 u){float k=texture2D(z,u).r;return 1./max(k*k*M,.012);}' +
    // La deuxième image, prise du point d'arrivée : elle prend le relais en avançant. À la fin, c'est exactement la photo de la case.
    'vec2 ub(vec3 p){p-=K;return vec2((p.x/p.z*1440.+630.)/1200.,(480.-p.y/p.z*1440.)/960.);}float pb(vec2 u){float k=texture2D(y,u).r;return 1./max(k*k*Mb,.012);}' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y);vec2 q=abs(p-Q.xy)-Q.zw+rd;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-rd;float al=clamp(.5-d,0.,1.)*op;if(al<=0.){gl_FragColor=vec4(0.);return;}' +
    'vec3 r=vec3((p.x-V.x)/V.z,-(p.y-V.y)/V.z,1.);float l=78.-C.z,n=22.6,h0=22.6;vec2 u;for(int i=0;i<15;i++){u=uv(C+(n-C.z)*r);if(pr(clamp(u,.001,.999))<=n){for(int j=0;j<5;j++){float c=(n+h0)*.5;u=uv(C+(c-C.z)*r);if(pr(clamp(u,.001,.999))<=c)n=c;else h0=c;}l=n-C.z;break;}h0=n;n*=1.062;}u=uv(C+l*r);float ga=pr(clamp(u,.001,.999)),za=l+C.z,oa=za>60.?smoothstep(40.,58.,ga):1.-smoothstep(.012,.05,abs(ga-za)/za);vec2 dy=vec2(3.4/W.x*2.,0.);if(mb>.004)oa*=1.-smoothstep(.04,.10,(abs(pr(u+dy)-pr(u-dy))+abs(pr(u+dy.yx*W.x/W.y)-pr(u-dy.yx*W.x/W.y)))/za);' +
    // L'eau vit : de vraies rides, calculées sur la surface du lac, plus calmes au loin.
    'float dz=r.x*X.z+r.y*Y.z-N.z;if(dz<-.002&&texture2D(z,u).g>.5){float L=he/-dz;vec2 w=vec2(r.x*X.x+r.y*Y.x-N.x,r.x*X.y+r.y*Y.y-N.y)*L+V.w*vec2(0.,1.);float k=ns(w*vec2(1.1,3.2)+vec2(t*.5,t*.9))+.5*ns(w*vec2(2.7,8.)-vec2(t*.8,-t*1.4))-.75;u.y+=k*min(.0075,.05/(L+3.));u.x+=k*.0012;}' +
    'vec3 e=texture2D(a,clamp(u,.0005,.9995)).rgb;if(mb>.001){float D=K.z-C.z,o=67.+D,q=12.2,k0=12.2;vec2 v=u;for(int i=0;i<15;i++){v=ub(C+(q+D)*r);if(pb(clamp(v,.002,.998))<=q){for(int j=0;j<5;j++){float c=(q+k0)*.5;v=ub(C+(c+D)*r);if(pb(clamp(v,.002,.998))<=c)q=c;else k0=c;}o=q+D;break;}k0=q;q*=1.082;}v=ub(C+o*r);float gb=pb(clamp(v,.002,.998)),zb=o-D,ob=zb>50.?smoothstep(30.,48.,gb):1.-smoothstep(.012,.05,abs(gb-zb)/zb);vec2 dx=vec2(.0035,0.);ob*=1.-smoothstep(.05,.13,(abs(pb(v+dx)-pb(v-dx))+abs(pb(v+dx.yx*1.25)-pb(v-dx.yx*1.25)))/zb);vec2 f=smoothstep(vec2(0.),vec2(.045,.05),v)*smoothstep(vec2(0.),vec2(.045,.05),1.-v);float full=step(.9999,mb)*step(0.,min(v.x,v.y))*step(max(v.x,v.y),1.);float oy=r.x*X.z+r.y*Y.z-N.z;v+=(u-uv(C+l*r))*(1.-mb);e=mix(e,texture2D(b,clamp(v,.001,.999)).rgb,mix(clamp(mb*ob+(1.-oa)*ob*smoothstep(0.,.25,mb),0.,1.),1.,step(.9995,mb))*max(f.x*f.y,full));}gl_FragColor=vec4(e*al,al);}';
  var pg = g.createProgram(), ok = [[g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [g.FRAGMENT_SHADER, FS]].every(function (x) { var s = g.createShader(x[0]); g.shaderSource(s, x[1]); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(s)); return false; } g.attachShader(pg, s); return true; });
  if (!ok) return sans(); g.linkProgram(pg); g.useProgram(pg); G = g; g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pg, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(pg, 'p'), 2, g.FLOAT, false, 0, 0);
  var U = function (k) { return g.getUniformLocation(pg, k); }, reste = 4;
  [['a', 'jeux/m/lac3-' + n + '-' + H + '.webp'], ['z', 'jeux/m/relief3-' + n + '.webp'], ['b', 'jeux/m/gite2-' + H + '.webp'], ['y', 'jeux/m/relief3-c.webp']].forEach(function (x, k) { var i = new Image(); i.decoding = 'async'; i.onerror = sans; i.onload = function () { if (!G) return; g.activeTexture(g.TEXTURE0 + k); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, i); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (q) { g.texParameteri(g.TEXTURE_2D, q[0], q[1]); }); g.uniform1i(U(x[0]), k); if (!--reste) partir(); }; i.src = x[1]; });
  var E = P.R, dr = [E[0][0], E[1][0], E[2][0]], hau = [E[0][1], E[1][1], E[2][1]], arr = [E[0][2], E[1][2], E[2][2]];
  function doucement(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10); }
  function partir() { prete = 1; o.append(c); requestAnimationFrame(image); }
  // La case d'arrivée : la même image, prise du point où notre avancée se termine. La maison s'y pose exactement.
  function cible() { var b = document.querySelector('#v-accueil .ap.a1'), i = b && b.querySelector('.dfl>span:first-child img'); if (!b || !i || document.body.dataset.page !== 'accueil' || scrollY > 4) return null; var r = b.getBoundingClientRect(); if (r.width < 50) return null; var w = b.offsetWidth, hh = b.offsetHeight, k = Math.max(w / 1200, hh / 960); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: w, h: hh, r: parseFloat(getComputedStyle(b).borderRadius) || 32, f: P.fB * k, cx: r.left + r.width / 2 + (960 - 930) * k, cy: r.top + r.height / 2 + (540 - 540) * k }; }
  function image(m) {
    if (!o || !G) return; T0 = T0 || m; var w = o.clientWidth, hh = o.clientHeight, d = Math.min(devicePixelRatio || 1, w > 700 ? 2 : 3) * fin0, t = (m - T0) / 1000;
    // La plus grande finesse de l'écran. Un téléphone qui peine baisse d'un cran sans que ça se voie : la fluidité passe avant.
    if (m0 && m - m0 > 70 && !document.hidden) { gros++; if (gros === 2) fin0 *= .5; if (gros > 5) return fondu(); }
    if (m0 && m - m0 < 200) { lent = lent * .8 + (m - m0) * .2; if (++nim > 7 && lent > 21 && fin0 > .55) { fin0 *= .78; nim = 0; lent = 16; } } m0 = m;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(hh * d)) { c.width = Math.round(w * d); c.height = Math.round(hh * d); g.viewport(0, 0, c.width, c.height); }
    if (!DM && app && t > .62) DM = m; if (!DM && t > 8) return fondu();
    // On avance tout de suite, sans temps mort ; si l'application n'est pas prête, on continue de glisser très doucement.
    var s = 1 - Math.pow(1 - Math.min(1, t / 1.5), 2.6), q = DM ? (m - DM) / 720 : 0; s = s * .93; if (DM) { s = s + (1 - s) * doucement(q * 1.15); }
    var j = DM ? cible() : null; if (DM && !j) return fondu(); if (DM && !fini) { fini = 1; R.classList.add('pose', 'pose0', 'range'); R.classList.remove('film'); }
    var e = doucement(q), pl = { x: w / 2, y: hh / 2, w: w, h: hh, r: 0, f: Math.max(w * P.part, hh * P.parh) , cx: w / 2, cy: hh * P.cy }, mi = function (a, b) { return a + (b - a) * e; }, k = function (n1) { return mi(pl[n1], j ? j[n1] : 0); };
    if (!j) { e = 0; }
    var rec = P.recul * s, lat = Math.sin(s * 3.14159) * .0 + (1 - s) * P.lat, C = [dr[0] * lat + dr[1] * rec, hau[0] * lat + hau[1] * rec, -(arr[0] * lat + arr[1] * rec)];
    g.uniform2f(U('S'), c.width, c.height); g.uniform2f(U('W'), P.W, P.H); g.uniform1f(U('F'), P.f); g.uniform1f(U('M'), P.mx); g.uniform1f(U('Mb'), RELIEF.c.mx); g.uniform1f(U('mb'), Math.max(.002, doucement((s - .12) / .86))); g.uniform3f(U('K'), dr[1] * P.recul, hau[1] * P.recul, -arr[1] * P.recul); g.uniform1f(U('t'), t); g.uniform1f(U('he'), P.haut);
    g.uniform4f(U('V'), k('cx') * d, k('cy') * d, k('f') * d, rec); g.uniform4f(U('Q'), k('x') * d, k('y') * d, k('w') / 2 * d + (e < .01 ? 9 : 0), k('h') / 2 * d + (e < .01 ? 9 : 0)); g.uniform1f(U('rd'), k('r') * d); g.uniform3f(U('C'), C[0], C[1], C[2]); g.uniform3f(U('X'), dr[0], dr[1], dr[2]); g.uniform3f(U('Y'), hau[0], hau[1], hau[2]); g.uniform3f(U('N'), arr[0], arr[1], arr[2]);
    g.uniform1f(U('op'), q > .94 ? 1 - doucement((q - .94) / .32) : 1); g.drawArrays(g.TRIANGLES, 0, 3); if (e > 0) o.style.background = 'none';
    if (q > 1.28) { oter(); R.classList.remove('range'); return; } requestAnimationFrame(image);
  }
})();
