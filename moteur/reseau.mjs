// Accès web poli : respecte robots.txt, une requête à la fois par site, pause entre deux pages.
import fs from 'node:fs'; import zlib from 'node:zlib'; import { createHash } from 'node:crypto';
export const UA = 'VeilleMaisonFamiliale/1.0 (outil familial non commercial)';
const attendre = ms => new Promise(r => setTimeout(r, ms));
const robots = new Map(), files = new Map(), dernier = new Map();

export function lireRobots(txt) {
  const regles = []; let actif = false, precedentUA = false, delai = 0;
  if (!/user-agent/i.test(txt)) return { regles, delai };
  for (const l of txt.split(/\r?\n/)) {
    const m = l.replace(/#.*/, '').match(/^\s*(user-agent|disallow|allow|crawl-delay)\s*:\s*(.*?)\s*$/i); if (!m) continue;
    const k = m[1].toLowerCase();
    if (k === 'user-agent') { if (!precedentUA) actif = false; if (m[2] === '*') actif = true; precedentUA = true; continue; }
    precedentUA = false; if (!actif) continue;
    if (k === 'crawl-delay') delai = Math.min(30, parseFloat(m[2]) || 0);
    else if (m[2]) regles.push({ ok: k === 'allow', long: m[2].length, re: new RegExp('^' + m[2].replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\$(?!$)/g, '\\$')) });
  }
  return { regles, delai };
}
export function autorise(r, chemin) {
  let best = null; for (const x of r.regles) if (x.re.test(chemin) && (!best || x.long > best.long || (x.long === best.long && x.ok))) best = x;
  return !best || best.ok;
}
async function brut(url, opt = {}) {
  const f = process.env.CACHE_PAGES && !/robots\.txt/.test(url) && `prive/pages/${createHash('md5').update(url).digest('hex')}.gz`;
  if (f && fs.existsSync(f)) return { ...JSON.parse(zlib.gunzipSync(fs.readFileSync(f))), cache: true };
  const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'fr', ...(opt.headers || {}) }, signal: AbortSignal.timeout(40000), redirect: 'follow' });
  const buf = Buffer.from(await r.arrayBuffer());
  const cs = (r.headers.get('content-type') || '').match(/charset=([\w-]+)/i)?.[1] || buf.subarray(0, 2000).toString('latin1').match(/charset=["']?([\w-]+)/i)?.[1] || 'utf-8';
  let texte; try { texte = new TextDecoder(cs).decode(buf); } catch { texte = buf.toString('utf8'); } if ((texte.match(/\ufffd/g) || []).length > 8) texte = new TextDecoder('windows-1252').decode(buf);
  if (f && r.status === 200) { fs.mkdirSync('prive/pages', { recursive: true }); fs.writeFileSync(f, zlib.gzipSync(JSON.stringify({ statut: r.status, url: r.url, texte }))); }
  return { statut: r.status, url: r.url, texte };
}
export async function page(url, pause = 2000) {
  const u = new URL(url), h = u.host;
  if (!robots.has(h)) robots.set(h, brut(`${u.protocol}//${h}/robots.txt`).then(r => {
    if (r.statut === 403 || r.statut === 429) return { bloque: true, regles: [], delai: 0 };
    return r.statut === 200 ? lireRobots(r.texte) : { regles: [], delai: 0 };
  }).catch(() => ({ regles: [], delai: 0 })));
  const rb = await robots.get(h);
  if (rb.bloque) throw Object.assign(new Error('Le site refuse les robots'), { code: 'REFUS' });
  if (!autorise(rb, u.pathname + u.search)) throw Object.assign(new Error('Page interdite par robots.txt : ' + u.pathname), { code: 'ROBOTS' });
  const avant = files.get(h) || Promise.resolve();
  const tache = avant.catch(() => {}).then(async () => {
    if (process.env.CACHE_PAGES && fs.existsSync(`prive/pages/${createHash('md5').update(url).digest('hex')}.gz`)) return brut(url);
    const reste = (dernier.get(h) || 0) + Math.max(pause, rb.delai * 1000) - Date.now(); if (reste > 0) await attendre(reste);
    for (let e = 0; ; e++) {
      try {
        const r = await brut(url); dernier.set(h, Date.now());
        if (r.statut >= 500 && e < 1) { await attendre(5000); continue; }
        if (r.statut === 403 || r.statut === 429 || (r.statut === 202 && !r.texte)) throw Object.assign(new Error('Accès refusé (' + r.statut + ')'), { code: 'REFUS' });
        return r;
      } catch (x) { dernier.set(h, Date.now()); if (x.code === 'REFUS' || e >= 1) throw x; await attendre(4000); }
    }
  });
  files.set(h, tache); return tache;
}
export async function json(url) { for (let e = 0; ; e++) { try { const r = await brut(url, { headers: { accept: 'application/json' } }); if (r.statut === 200) return JSON.parse(r.texte); if (e >= 3) throw new Error('HTTP ' + r.statut + ' ' + url); } catch (x) { if (e >= 3) throw x; } await attendre(1200 * (e + 1)); } }
export { attendre };
