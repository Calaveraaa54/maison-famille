// Espace famille : un arbre de données partagé en direct (Firebase Realtime Database, offre gratuite), sans compte pour la famille.
// Sans base configurée ou sans lien privé, tout reste sur l'appareil.
const lireL = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const ecrireL = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
export const params = () => new URLSearchParams(location.hash.slice(1));
export const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);

export const famille = { arbre: {}, code: '', base: '', partage: false, enLigne: false, ecoute: () => { } };
const file = () => lireL('attente', []);
const poser = (chemin, val) => { const p = chemin.split('/').filter(Boolean); if (!p.length) { famille.arbre = val || {}; return; } let o = famille.arbre; for (const k of p.slice(0, -1)) o = o[k] && typeof o[k] === 'object' ? o[k] : (o[k] = {}); if (val === null || val === undefined) delete o[p.at(-1)]; else o[p.at(-1)] = val; };
const adresse = c => `${famille.base}/familles/${famille.code}/${c}.json`;
const garder = () => ecrireL('arbre', famille.arbre);

// La clé est aussi rangée hors du stockage habituel : certains téléphones vident l'un et pas l'autre, et l'icône épinglée peut la retrouver là.
async function reserve(c) { try { const b = await caches.open('famille-cle'), u = new URL('cle-locale', location.href.split('#')[0]).href; if (c) { await b.put(u, new Response(c)); navigator.storage?.persist?.().catch(() => { }); return c; } const r = await b.match(u), t = r ? await r.text() : ''; return /^[\w-]{20,64}$/.test(t) ? t : ''; } catch { return ''; } }
export function rejoindre(code, nom) { ecrireL('code', code); ecrireL('arbre', {}); ecrireL('attente', []); try { localStorage.removeItem('moi'); sessionStorage.setItem('prenom', nom || ''); } catch { } reserve(code).finally(() => { const u = new URL(location.href); u.searchParams.set('r', Date.now().toString(36)); u.hash = 'f=' + code; location.replace(u.href); }); }
export async function demarrer(ecoute) {
  famille.ecoute = ecoute; famille.arbre = lireL('arbre', {});
  const lue = fetch('famille.json', { cache: 'no-cache' }).then(r => r.json()).then(j => { const b = j.base.replace(/\/$/, ''); ecrireL('base', b); return b; }).catch(() => ''); famille.base = lireL('base', '') || await Promise.race([lue, new Promise(f => setTimeout(() => f(''), 4000))]); // l'adresse est retenue : on n'attend le réseau que la toute première fois
  const f = params().get('f'); if (f && /^[\w-]{20,64}$/.test(f)) ecrireL('code', f); famille.code = lireL('code', ''); if (!famille.code) { const c = await reserve(); if (c) { ecrireL('code', c); famille.code = c; } } else reserve(famille.code);
  famille.partage = !!(famille.base && famille.code); if (!famille.partage) return;
  // Appareil qui connaît déjà la famille : affichage immédiat, le direct arrive ensuite. Premier passage : 5 s au plus.
  await new Promise(fin => {
    const t = setTimeout(fin, Object.keys(famille.arbre.profils || {}).length ? 350 : 5000), es = new EventSource(adresse('direct'));
    const recu = (e, fusion) => { const m = JSON.parse(e.data); if (/^\/msgs\/tr-/.test(m.path)) { poser(m.path, m.data); famille.trait?.(m.path.slice(6)); return; } if (fusion) for (const [k, v] of Object.entries(m.data || {})) poser(m.path + '/' + k, v); else poser(m.path, m.data); for (const [c, v] of file()) poser(c, v); garder(); famille.enLigne = famille.recu = true; clearTimeout(t); fin(); famille.ecoute(); vider(); };
    es.addEventListener('put', e => recu(e, false)); es.addEventListener('patch', e => recu(e, true));
    es.onerror = () => { if (famille.enLigne) { famille.enLigne = false; famille.ecoute(); } }; es.onopen = () => { famille.enLigne = true; };
    es.addEventListener('cancel', () => { famille.partage = false; famille.refus = true; es.close(); fin(); famille.ecoute(); });
  });
  addEventListener('online', vider); addEventListener('visibilitychange', () => { if (!document.hidden) vider(); });
}
let occupe = false;
async function vider() {
  if (occupe || !famille.partage) return; occupe = true;
  try { for (let q = file(); q.length; q = file()) { const [c, v] = q[0]; const r = await fetch(adresse('direct/' + c), v === null ? { method: 'DELETE' } : { method: 'PUT', body: JSON.stringify(v) }); if (!r.ok && r.status >= 500) throw 0; if (!r.ok) famille.erreur = 'Un envoi a été refusé par la base (' + r.status + ').'; ecrireL('attente', file().slice(1)); } } catch { setTimeout(vider, 15000); } finally { occupe = false; }
}
export function ecrire(chemin, val) { poser(chemin, val); garder(); if (famille.partage) { ecrireL('attente', [...file().filter(x => x[0] !== chemin), [chemin, val]]); vider(); } }
// Le trait du dessin en direct : un envoi léger, sans file d'attente ni sauvegarde à chaque point. Seule la dernière version de chaque morceau compte.
const traits = new Map(); let trace = false; async function filer() { if (trace) return; trace = true; try { while (traits.size) { const [id, val] = traits.entries().next().value; traits.delete(id); let ok = false; for (let e = 0; e < 3 && !ok; e++) try { const r = await fetch(adresse('direct/msgs/' + id), { method: 'PUT', body: JSON.stringify(val) }); ok = r.ok || r.status < 500; } catch { await new Promise(f => setTimeout(f, 400)); } if (!ok && !traits.has(id)) ecrire('msgs/' + id, val); } } finally { trace = false; } }
export function tracer(id, val) { poser('msgs/' + id, val); if (famille.partage) { traits.set(id, val); filer(); } }
export const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export async function envoyerPhoto(id, donnees) { if (!famille.partage) { ecrireL('photo-' + id, donnees); return; } const r = await fetch(adresse('photos/' + id), { method: 'PUT', body: JSON.stringify(donnees) }); if (!r.ok) throw new Error('photo ' + r.status); }
const memoPhoto = new Map();
export function photo(id, v = '') { const m = id + v; if (!memoPhoto.has(m)) memoPhoto.set(m, famille.partage ? fetch(adresse('photos/' + id)).then(r => r.json()).catch(() => null) : Promise.resolve(lireL('photo-' + id, null))); return memoPhoto.get(m); }

// Relit ce qui est vraiment enregistré, pour ne jamais annoncer un envoi qui n'est pas arrivé.
export const relire = async c => { const r = await fetch(adresse('direct/' + c), { cache: 'no-store' }); if (!r.ok) throw new Error('refus ' + r.status); return r.json(); };
