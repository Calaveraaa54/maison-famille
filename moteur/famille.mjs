// Prépare l'espace famille : node moteur/famille.mjs  →  code secret et règles de la base dans prive/ (jamais publié)
import fs from 'node:fs'; import { randomBytes } from 'node:crypto';
fs.mkdirSync('prive', { recursive: true });
const f = 'prive/famille.json', S = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : { code: randomBytes(18).toString('base64url'), canal: 'maison-' + randomBytes(9).toString('hex') };
fs.writeFileSync(f, JSON.stringify(S));
// Les règles ne contiennent pas le code. Un espace n'est lisible ou modifiable que s'il a été ouvert une fois (marque « ouvert »), et seule « ouverture » permet de poser cette marque.
const OK = "root.child('familles').child($code).child('ouvert').exists()";
const txt = n => `newData.isString() && newData.val().length <= ${n}`, id = `${OK} && $i.matches(/^[a-z0-9-]{1,40}$/)`, libre = v => ({ $i: { '.write': id, '.validate': v } }), double = v => ({ $a: { $i: { '.write': `$a.matches(/^[a-z0-9-]{1,40}$/) && ${id}`, '.validate': v } } });
export const regles = ouverture => ({ rules: { '.read': false, '.write': false, familles: { $code: {
  ouvert: { '.write': ouverture ? '!data.exists() && $code.length >= 20' : false, '.validate': 'newData.isNumber()' },
  direct: { '.read': OK, profils: { $i: { '.write': id, '.validate': "newData.hasChildren(['nom'])", nom: { '.validate': txt(30) }, reprise: { '.validate': txt(200) }, filtres: { '.validate': txt(800) }, visite: { '.validate': txt(40) }, vu: { '.validate': 'newData.isNumber()' }, $autre: { '.validate': false } } },
    fav: double('newData.isNumber()'), cache: double('newData.isNumber()'), vues: double('newData.isNumber()'), avis: double(txt(12)), pris: double('newData.isNumber()'), votes: double('newData.isNumber()'),
    msgs: libre(txt(2500)), offres: libre(txt(9000)), idees: libre(txt(2500)), $autre: { '.validate': false } },
  photos: { $i: { '.read': OK, '.write': id, '.validate': txt(400000) } } } } } });
if (process.argv[1]?.endsWith('famille.mjs')) { fs.writeFileSync('prive/regles-ouverture.json', JSON.stringify(regles(true))); fs.writeFileSync('prive/regles-base.json', JSON.stringify(regles(false))); console.log('Règles écrites dans prive/ (ouverture, puis définitives).'); }
