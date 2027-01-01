// node moteur/version.mjs <numéro> : même numéro de version sur la page et sur tous ses fichiers. Sans lui, un téléphone peut mélanger ancien et nouveau.
import fs from 'node:fs';
const n = process.argv[2]; if (!/^\d+$/.test(n || '')) throw new Error('numéro attendu');
for (const f of fs.readdirSync('site').filter(f => /\.m?js$/.test(f) && f !== 'sw.js')) { const p = 'site/' + f, s = fs.readFileSync(p, 'utf8'), r = s.replace(/(from '\.\/[\w-]+\.m?js)(?:\?v=\d+)?'/g, `$1?v=${n}'`); if (r !== s) fs.writeFileSync(p, r); }
for (const f of fs.readdirSync('site/jeux').filter(f => /\.js$/.test(f) && f !== 'trois.js')) { const p = 'site/jeux/' + f, s = fs.readFileSync(p, 'utf8'), r = s.replace(/(from '\.\.?\/[\w-]+\.js)(?:\?v=\d+)?'/g, `$1?v=${n}'`); if (r !== s) fs.writeFileSync(p, r); }
fs.writeFileSync('site/index.html', fs.readFileSync('site/index.html', 'utf8').replace(/((?:href|src)="[\w-]+\.(?:css|js))(?:\?v=\d+)?"/g, '$1?v=' + n + '"')); fs.writeFileSync('site/version.json', JSON.stringify({ v: +n })); console.log('version', n);
// La liste complète d'une version : le téléphone la charge d'un bloc.
const L = ['index.html', 'courses/recettes.json', ...fs.readdirSync('site').filter(f => /\.(js|mjs|css|woff2)$/.test(f) && f !== 'sw.js'), ...fs.readdirSync('site/jeux').filter(f => /\.js$/.test(f)).map(f => 'jeux/' + f)]; fs.writeFileSync('site/fichiers.json', JSON.stringify({ v: +n, L }));
// Filet : aucune feuille ni aucun programme ne doit garder un ancien numéro (cuisine.css resté en 101 : la page de la semaine s'affichait sans mise en forme).
const H = fs.readFileSync('site/index.html', 'utf8'), vieux = [...H.matchAll(/(?:href|src)="([\w-]+\.(?:css|js))(?:\?v=(\d+))?"/g)].filter(m => m[2] !== n); if (vieux.length) throw new Error('ancien numéro : ' + vieux.map(m => m[1]).join(', '));
