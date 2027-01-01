// Notifications sur le téléphone : gratuites, sans compte ni application à installer.
// Notre propre facteur (un petit programme gratuit, dans le compte Google de la famille) porte des messages déjà chiffrés : seule la famille a la clé.
import { famille as F, ecrire } from './famille.js?v=128';
export const FACTEUR = 'https://script.google.com/macros/s/AKfycbxBnRNTX2CBYoeA_7g1Qk4tC7oX60E1-VY6VfqfbGhs0FLddKhppf4oiE0eh6fIPhqRnA/exec';
const CLE_PUB = 'BKTJ8EWOhhbB-Soi1424jAC6QR7ZNCnTi9FrAJARQ-X7jMtUJMawAzOCW2Zj1f0HCKUed4uxZb9z2xtwG3jYtf8';
// Le facteur répond toujours en clair ce qui s'est passé. Trois essais : un réseau de téléphone hésite souvent.
export async function facteur(o) { let e; for (let n = 0; n < 3; n++) try { const r = await fetch(FACTEUR, { method: 'POST', body: JSON.stringify(o) }), x = await r.json(); if (x.ok || x.cle) return x; e = new Error(x.erreur || 'facteur'); break; } catch (y) { e = y; await new Promise(f => setTimeout(f, 900 * (n + 1))); } throw e; }
export const NOUVELLES = 'mf-nouvelles-calaveraaa54-7k2q9x';
// Tout ce qui peut sonner, rangé comme dans les réglages d'un iPhone. Tout est allumé au départ, chacun éteint ce qu'il ne veut pas.
export const GROUPES = { 'Les maisons': { nouvelles: ['Nouvelles maisons', 'Une annonce qui répond à nos critères'], prix: ['Prix en baisse', 'Une maison suivie devient moins chère'], offres: ['Maisons proposées', 'Une annonce ajoutée par la famille'] }, 'La famille': { messages: ['Messages', 'Quelqu\'un écrit ou vous répond'], reactions: ['Réactions', 'Un émoji sur un de vos messages'], commun: ['Coups de cœur communs', 'Vous êtes plusieurs à aimer la même maison'], coeurs: ['Coups de cœur et visites', 'Quelqu\'un aime une maison, ou veut la visiter'] }, 'Les courses': { courses: ['Repas et courses', 'Une envie, ou les courses sont faites'] }, 'Les jeux': { invites: ['Invitations', 'Quelqu\'un vous invite à jouer'], tour: ['À vous de jouer', 'On n\'attend plus que vous'], parties: ['Parties en cours', 'Quelqu\'un veut jouer, ou une partie est finie'], bavardages: ['Messages des jeux', 'Ce qu\'on se dit pendant une partie'] } };
export const CAT = Object.assign({}, ...Object.values(GROUPES));
// Les réglages d'avant n'avaient que six sortes : tant qu'une personne n'est pas revenue, on suit son ancien choix.
const ANCIEN = { invites: 'jeux', tour: 'jeux', parties: 'jeux', bavardages: 'jeux', reactions: 'messages', prix: 'nouvelles' }, V2 = 'al-v2';
// Quand ça peut sonner : tout le temps (0), jamais la nuit (1), seulement le soir et le week-end (2).
export const quand = moi => +(F.arbre.cache?.[moi]?.['al-quand'] || 0), reglerQuand = (moi, v) => { ecrire(`cache/${moi}/al-quand`, v || null); garder('quand', v).catch(() => { }); };
export const heureOk = (v, d = new Date()) => { const h = d.getHours(), we = d.getDay() % 6 === 0; return !v || (v === 1 ? h >= 8 && h < 22 : h >= (we ? 9 : 18) && h < 22); };
const accepte = (k, c) => { const x = F.arbre.cache?.[k] || {}; if (!heureOk(+x['al-quand'] || 0)) return false; return !!(x[V2] ? x['al-' + c] : x['al-' + (ANCIEN[c] || c)]); };
export const joignable = k => { const x = F.arbre.cache?.[k] || {}; return !!x['al-ici'] || Object.keys(x).some(y => /^al-(?!v2|ici|quand)/.test(y) && x[y]); };
const enc = new TextEncoder(), sha = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s))), hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join(''), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
const sujet = async k => 'mf' + hex(await sha(`${F.code}|alertes|${k}`)).slice(0, 44), cle = async () => await sha(`${F.code}|cle-alertes`);
const bd = () => new Promise((ok, ko) => { const r = indexedDB.open('maison', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const garder = async (k, v) => { const b = await bd(); await new Promise((ok, ko) => { const t = b.transaction('k', 'readwrite'); t.objectStore('k').put(v, k); t.oncomplete = ok; t.onerror = () => ko(t.error); }); b.close(); };
const iOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), installee = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const lu = k => { try { return localStorage.getItem(k); } catch { return null; } }, mettre = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } };
// oui : actives ici ; non : possibles ; installer : iPhone, à mettre d'abord sur l'écran d'accueil ; refuse : bloquées dans le téléphone ; absent : navigateur sans notifications ; prive : lien familial absent
export const surIphone = iOS;
export function etat() { if (!F.partage) return 'prive'; if (iOS() && !installee()) return 'installer'; if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return 'absent'; if (Notification.permission === 'denied') return 'refuse'; return Notification.permission === 'granted' && lu('alertes') === '1' ? 'oui' : 'non'; }
// Avant le premier choix, tout est coché.
export const choisies = moi => { const x = F.arbre.cache?.[moi] || {}; return Object.keys(CAT).filter(c => x[V2] ? x['al-' + c] : true); };
function toutAllumer(moi, sauf = []) { for (const c of Object.keys(CAT)) if (!sauf.includes(c)) ecrire(`cache/${moi}/al-${c}`, Date.now()); ecrire(`cache/${moi}/${V2}`, Date.now()); }
const octets = s => Uint8Array.from(atob((s + '==='.slice((s.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function abonner(moi) {
  const sw = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready;
  let a = await sw.pushManager.getSubscription(); const bonne = a && a.options.applicationServerKey && b64(a.options.applicationServerKey) === b64(octets(CLE_PUB)); if (a && !bonne) { await a.unsubscribe(); a = null; }
  a ??= await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets(CLE_PUB) });
  const j = a.toJSON(), topics = [await sujet(moi), ...(choisies(moi).some(c => c === 'nouvelles' || c === 'prix') ? [NOUVELLES] : [])];
  await garder('cle', await cle()); await garder('nouvelles', NOUVELLES); await garder('choix', choisies(moi)); await garder('quand', quand(moi)); if (!lu('alertesT')) await garder('vuN', Date.now());
  await facteur({ endpoint: j.endpoint, auth: j.keys.auth, p256dh: j.keys.p256dh, topics });
  mettre('alertes', '1'); mettre('alertesT', Date.now()); mettre('alertesQui', moi); mettre('facteur', '1'); mettre('al-coupe', null); ecrire(`cache/${moi}/al-ici`, Date.now());
}
// Doit être appelée depuis un appui : le téléphone affiche alors sa propre question « Autoriser ? ».
export async function activer(moi, sauf = []) { const p = await Notification.requestPermission(); if (p !== 'granted') return etat(); if (!F.arbre.cache?.[moi]?.[V2]) toutAllumer(moi, sauf); else for (const c of Object.keys(CAT)) { const x = F.arbre.cache[moi]['al-' + c], g = Object.values(GROUPES).find(L => c in L), tout = Object.keys(g).every(k => sauf.includes(k)), rien = Object.keys(g).every(k => !F.arbre.cache[moi]['al-' + k]); if (tout && x) ecrire(`cache/${moi}/al-${c}`, null); else if (!tout && rien) ecrire(`cache/${moi}/al-${c}`, Date.now()); } mettre('alertes', '1'); mettre('alertesT', 0); mettre('al-coupe', null); await abonner(moi); return 'oui'; }
export async function regler(moi, c, on) { if (!F.arbre.cache?.[moi]?.[V2]) toutAllumer(moi, on ? [] : [c]); else ecrire(`cache/${moi}/al-${c}`, on ? Date.now() : null); if (etat() === 'oui') { await garder('choix', choisies(moi).filter(x => on || x !== c)); if (c === 'nouvelles' || c === 'prix') await abonner(moi); } }
export async function reglerTout(moi, L, on) { for (const c of L) await regler(moi, c, on); }
export async function couper() { const a = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription(); if (a) { await facteur({ a: 'stop', endpoint: a.endpoint }).catch(() => { }); await a.unsubscribe(); } mettre('alertes', null); mettre('al-coupe', '1'); }
// L'abonnement expire s'il n'est pas renouvelé : fait tout seul à l'ouverture, une fois par jour.
export async function entretenir(moi) { try { const x = F.arbre.cache?.[moi] || {}; if (!moi || !F.partage) return; if (Object.keys(x).some(y => /^al-(?!quand)/.test(y) && x[y]) && !x[V2]) { const L = Object.entries(ANCIEN).filter(([, v]) => !x['al-' + v]).map(([c]) => c); for (const c of ['nouvelles', 'messages', 'commun', 'offres']) if (!x['al-' + c]) L.push(c); toutAllumer(moi, L); }
  // Autorisées dans les réglages du téléphone sans passer par ici : on s'abonne tout seul. Retirées : on s'en aperçoit.
  const permis = 'Notification' in window && Notification.permission === 'granted' && !(iOS() && !installee()); if (permis && lu('alertes') !== '1' && !lu('al-coupe') && 'PushManager' in window) { if (!F.arbre.cache?.[moi]?.[V2]) toutAllumer(moi); await abonner(moi); } else if (etat() === 'oui') { navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => { }); const a = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription(); if (!a || Date.now() - (+lu('alertesT') || 0) > 864e5 || lu('alertesQui') !== moi || lu('facteur') !== '1') await abonner(moi); else await garder('choix', choisies(moi)); } } catch { } }
// Le réglage du téléphone a changé pendant que l'application est ouverte : l'écran suit.
export function suivreTelephone(f) { let e = etat(); const g = () => { const n = etat(); if (n !== e) { e = n; f(n); } }; try { navigator.permissions?.query({ name: 'notifications' }).then(p => p.addEventListener('change', g), () => { }); } catch { } document.addEventListener('visibilitychange', () => { if (!document.hidden) g(); }); return () => { e = etat(); }; }
async function chiffrer(o) { const iv = crypto.getRandomValues(new Uint8Array(12)), k = await crypto.subtle.importKey('raw', await cle(), 'AES-GCM', false, ['encrypt']), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(o)))); return b64(Uint8Array.from([...iv, ...c])); }
async function poster(topic, o) { try { const x = await facteur({ topic, message: await chiffrer(o) }); return x.n > 0 ? true : x.d?.length ? false : null; } catch { return false; } }
// À chaque personne qui a choisi cette sorte d'alerte, et à elle seulement.
export async function prevenirLes(qui, cat, o) { if (!F.partage) return; const ts = o.s ? String(o.s).slice(0, 80) : 'maison'; await Promise.all(qui.filter(k => accepte(k, cat)).map(async k => poster(await sujet(k), { t: String(o.t).slice(0, 80), c: String(o.c || '').slice(0, 220), u: o.u || '', s: ts }))); }
export const essai = moi => sujet(moi).then(x => poster(x, { t: 'Tout fonctionne', c: 'Les alertes de la famille arriveront ici.', u: '', s: 'essai' }));
// Un rappel à l'heure dite, même application fermée : le facteur garde le message, chiffré, et le dépose le moment venu. Chaque personne reçoit le sien.
export async function plusTard(qui, cat, id, t, o) { if (!F.partage) return false; let ok = 0; await Promise.all(qui.filter(k => accepteR(k, cat)).map(async k => { try { const x = await facteur({ a: 'plus-tard', id: `${id}-${k}`.slice(0, 60), t, pour: await sujet(k), mot: await chiffrer({ t: String(o.t).slice(0, 80), c: String(o.c || '').slice(0, 220), u: o.u || '', s: String(o.s || id).slice(0, 80) }) }); ok += !!x.ok; } catch { } })); return ok > 0; }
const accepteR = (k, c) => { const x = F.arbre.cache?.[k] || {}; return !!(x[V2] ? x['al-' + c] : x['al-' + (ANCIEN[c] || c)]); };
export const oublierPlusTard = (qui, id) => Promise.all(qui.map(k => facteur({ a: 'oublie', id: `${id}-${k}`.slice(0, 60) }).catch(() => 0)));
