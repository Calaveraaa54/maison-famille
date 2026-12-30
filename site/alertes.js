// Notifications sur le téléphone : gratuites, sans compte ni application à installer.
// Le navigateur s'abonne auprès de ntfy.sh, qui ne transporte que des messages chiffrés : seule la famille a la clé.
import { famille as F, ecrire } from './famille.js?v=29';
const NTFY = 'https://ntfy.sh', CLE_PUB = 'BEMjM0sNxh41x0a6Lz3YaqkJ7AUhZefxsOQgw-at69i0fM1CybVBcj7-QQXf4N_tPCgFnOXdRbQ5jrSrr9Yg9Lc';
export const NOUVELLES = 'mf-nouvelles-calaveraaa54-7k2q9x';
export const CAT = { nouvelles: ['Nouvelles maisons', 'Une annonce qui répond à nos critères'], messages: ['Messages', 'Quelqu\'un écrit, répond ou aime votre message'], commun: ['Coups de cœur communs', 'Vous êtes plusieurs à aimer la même maison'], coeurs: ['Coups de cœur de chacun', 'Quelqu\'un aime une maison'], offres: ['Maisons proposées', 'Une annonce ajoutée par la famille'], jeux: ['Les jeux', 'Quand c\'est à toi de jouer, et où en est la partie'] };
const enc = new TextEncoder(), sha = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s))), hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join(''), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
const sujet = async k => 'mf' + hex(await sha(`${F.code}|alertes|${k}`)).slice(0, 44), cle = async () => await sha(`${F.code}|cle-alertes`);
const bd = () => new Promise((ok, ko) => { const r = indexedDB.open('maison', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const garder = async (k, v) => { const b = await bd(); await new Promise((ok, ko) => { const t = b.transaction('k', 'readwrite'); t.objectStore('k').put(v, k); t.oncomplete = ok; t.onerror = () => ko(t.error); }); b.close(); };
const iOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), installee = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const lu = k => { try { return localStorage.getItem(k); } catch { return null; } }, mettre = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } };
// oui : actives ici ; non : possibles ; installer : iPhone, à mettre d'abord sur l'écran d'accueil ; refuse : bloquées dans le téléphone ; absent : navigateur sans notifications ; prive : lien familial absent
export function etat() { if (!F.partage) return 'prive'; if (iOS() && !installee()) return 'installer'; if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return 'absent'; if (Notification.permission === 'denied') return 'refuse'; return Notification.permission === 'granted' && lu('alertes') === '1' ? 'oui' : 'non'; }
export const choisies = moi => Object.keys(CAT).filter(c => F.arbre.cache?.[moi]?.['al-' + c]);
const octets = s => Uint8Array.from(atob((s + '==='.slice((s.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function abonner(moi) {
  const sw = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready;
  let a = await sw.pushManager.getSubscription(); const bonne = a && a.options.applicationServerKey && b64(a.options.applicationServerKey) === b64(octets(CLE_PUB)); if (a && !bonne) { await a.unsubscribe(); a = null; }
  a ??= await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets(CLE_PUB) });
  const j = a.toJSON(), topics = [await sujet(moi), ...(choisies(moi).includes('nouvelles') ? [NOUVELLES] : [])];
  await garder('cle', await cle()); await garder('nouvelles', NOUVELLES); if (!lu('alertesT')) await garder('vuN', Date.now());
  const r = await fetch(NTFY + '/v1/webpush', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: j.endpoint, auth: j.keys.auth, p256dh: j.keys.p256dh, topics }) }); if (!r.ok) throw new Error('service ' + r.status);
  mettre('alertes', '1'); mettre('alertesT', Date.now()); mettre('alertesQui', moi);
}
// Doit être appelée depuis un appui : le téléphone affiche alors sa propre question « Autoriser ? ».
export async function activer(moi) { const p = await Notification.requestPermission(); if (p !== 'granted') return etat(); if (!choisies(moi).length) for (const c of Object.keys(CAT)) if (c !== 'coeurs') ecrire(`cache/${moi}/al-${c}`, Date.now()); await abonner(moi); return 'oui'; }
export async function regler(moi, c, on) { ecrire(`cache/${moi}/al-${c}`, on ? Date.now() : null); if (etat() === 'oui' && c === 'nouvelles') await abonner(moi); }
export async function couper() { const a = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription(); if (a) { await fetch(NTFY + '/v1/webpush', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: a.endpoint }) }).catch(() => { }); await a.unsubscribe(); } mettre('alertes', null); }
// L'abonnement expire s'il n'est pas renouvelé : fait tout seul à l'ouverture, une fois par jour.
export async function entretenir(moi) { try { if (etat() === 'oui' && !lu('al-jeux')) { mettre('al-jeux', '1'); ecrire(`cache/${moi}/al-jeux`, Date.now()); } if (etat() === 'oui' && (Date.now() - (+lu('alertesT') || 0) > 864e5 || lu('alertesQui') !== moi)) await abonner(moi); } catch { } }
async function chiffrer(o) { const iv = crypto.getRandomValues(new Uint8Array(12)), k = await crypto.subtle.importKey('raw', await cle(), 'AES-GCM', false, ['encrypt']), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(o)))); return b64(Uint8Array.from([...iv, ...c])); }
async function poster(topic, o) { for (let n = 0; n < 2; n++) try { const r = await fetch(NTFY + '/', { method: 'POST', keepalive: true, body: JSON.stringify({ topic, message: await chiffrer(o) }) }); if (r.ok) return true; } catch { await new Promise(f => setTimeout(f, 2500)); } return false; }
// À chaque personne qui a choisi cette sorte d'alerte, et à elle seulement.
export async function prevenirLes(qui, cat, o) { if (!F.partage) return; const ts = o.s ? String(o.s).slice(0, 80) : 'maison'; await Promise.all(qui.filter(k => F.arbre.cache?.[k]?.['al-' + cat]).map(async k => poster(await sujet(k), { t: String(o.t).slice(0, 80), c: String(o.c || '').slice(0, 220), u: o.u || '', s: ts }))); }
export const essai = moi => sujet(moi).then(x => poster(x, { t: 'Tout fonctionne', c: 'Les alertes de la famille arriveront ici.', u: '', s: 'essai' }));
