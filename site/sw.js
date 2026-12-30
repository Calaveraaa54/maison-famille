// Reçoit les notifications, même quand l'application est fermée. Aucune page n'est mise en mémoire ici.
const bd = () => new Promise((ok, ko) => { const r = indexedDB.open('maison', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const lire = async k => { const b = await bd(); return new Promise(ok => { const r = b.transaction('k').objectStore('k').get(k); r.onsuccess = () => { b.close(); ok(r.result); }; r.onerror = () => { b.close(); ok(null); }; }); };
const garder = async (k, v) => { const b = await bd(); return new Promise(ok => { const t = b.transaction('k', 'readwrite'); t.objectStore('k').put(v, k); t.oncomplete = t.onerror = () => { b.close(); ok(); }; }); };
const euro = n => Number(n).toLocaleString('fr-FR') + ' €';
async function dechiffrer(x) { const b = Uint8Array.from(atob(x), c => c.charCodeAt(0)), k = await crypto.subtle.importKey('raw', await lire('cle'), 'AES-GCM', false, ['decrypt']); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12)))); }
// Le signal « nouvelles maisons » ne contient rien : le détail est toujours lu sur notre propre site.
async function nouvelles() {
  const j = await (await fetch('data/dernieres.json?' + Date.now(), { cache: 'no-store' })).json(), vu = await lire('vuN') || Date.now() - 864e5, choix = await lire('choix') || ['nouvelles', 'prix'], L = j.maisons.filter(m => m.t > vu && choix.includes(m.baisse ? 'prix' : 'nouvelles')); await garder('vuN', Math.max(vu, ...j.maisons.map(m => m.t)));
  if (!L.length) return { t: 'Annonces mises à jour', c: 'Rien de nouveau pour nos critères cette fois.', u: '', s: 'maj', muet: true, efface: true };
  const l = m => `${euro(m.prix)}${m.surface ? ` · ${m.surface} m²` : ''}${m.terrain ? ` · terrain ${Number(m.terrain).toLocaleString('fr-FR')} m²` : ''}`;
  if (L.length === 1) { const m = L[0]; return { t: m.baisse ? `Prix en baisse à ${m.commune}` : `Nouvelle maison à ${m.commune}`, c: `${m.baisse ? `−${euro(m.baisse)} : ` : ''}${l(m)} · note ${m.note}/100`, u: '#m=' + m.id, s: 'n-' + m.id, img: m.photo }; }
  return { t: `${L.length} nouvelles maisons`, c: L.slice(0, 4).map(m => `${m.commune}, ${euro(m.prix)}`).join('\n') + (L.length > 4 ? '\n…' : ''), u: '#p=neuf', s: 'nouvelles', img: L[0].photo };
}
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  let o = { t: 'Projet en famille', c: 'Du nouveau dans l\'application.', u: '', s: 'maison' };
  try { const j = e.data.json(); if (j.event === 'subscription_expiring') o = { t: 'Projet en famille', c: 'Ouvrez l\'application pour continuer à recevoir les alertes.', u: '', s: 'renouveler' }; else o = j.message.topic === await lire('nouvelles') ? await nouvelles() : await dechiffrer(j.message.message); } catch { }
  await self.registration.showNotification(o.t, { body: o.c, icon: 'icone-192.png', badge: 'icone-badge.png', tag: o.s, renotify: !o.muet, silent: !!o.muet, lang: 'fr', data: { u: o.u }, ...(o.img ? { image: o.img } : {}) }); if (o.efface) { await new Promise(f => setTimeout(f, 900)); for (const n of await self.registration.getNotifications({ tag: 'maj' })) n.close(); } else try { await self.navigator.setAppBadge?.(); } catch { }
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); const u = e.notification.data?.u || ''; e.waitUntil((async () => { const C = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }), c = C.find(x => x.url.startsWith(self.registration.scope)); if (c) { await c.focus().catch(() => { }); c.postMessage({ u }); } else await self.clients.openWindow('./' + u); })()); });

// Sans réseau, l'application s'ouvre quand même : le réseau d'abord, la dernière copie sinon. Les versions restent donc toujours à jour.
const COPIE = 'appli-1', cleC = u => { const x = new URL(u); x.search = ''; x.hash = ''; return x.href; };
self.addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || r.headers.has('range')) return; const ici = u.origin === self.location.origin && u.href.startsWith(self.registration.scope) && !/\/(data\/f|jeu\/mots)\//.test(u.pathname), leaf = u.host === 'cdn.jsdelivr.net' && u.pathname.includes('leaflet'); if (!ici && !leaf) return;
  e.respondWith((async () => { const c = await caches.open(COPIE), k = cleC(u.href); try { const s = await Promise.race([fetch(r), new Promise((_, n) => setTimeout(() => n(new Error('lent')), 9000))]); if (s.ok || leaf && s.type === 'opaque') e.waitUntil(c.put(k, s.clone()).catch(() => { })); return s; } catch (x) { return await c.match(k) || (r.mode === 'navigate' ? await c.match(self.registration.scope) || await c.match(self.registration.scope + 'index.html') : null) || fetch(r); } })()); });
