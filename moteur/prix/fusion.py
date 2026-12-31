# Fait entrer les nouveaux prix dans l'application, avec des garde-fous : un prix qui bouge trop d'un coup est presque toujours une erreur de saisie, on garde alors l'ancien.
import json, sys
P = json.load(open('/tmp/prix.json')); X = json.load(open('/tmp/paires.json')); f = 'site/courses/ingredients.json'; d = json.load(open(f)); I = d['ing']
# Prix repris à la main ou de l'Insee : le robot n'y touche pas.
FIXE = {'boeuf-bourguignon', 'ricotta', 'riz-rond', 'poivre', 'coulis', 'noix', 'speculoos', 'parmesan', 'sesame', 'petit-pois', 'garam-masala', 'laurier', 'semoule', 'quinoa', 'cheddar', 'boulgour', 'fleur-oranger', 'sucre-vanille', 'raclette', 'piment-poudre', 'pruneau'}
if len(P) < 150 or len(X['paires']) < 20 or X['n'] < 20000: sys.exit('Relevés trop maigres ce mois-ci : on garde les prix actuels.')
maj = ref = 0
for k, o in I.items():
    x = o.get('x')
    if not x or x.get('src') == 'insee' or k in FIXE or k not in P: continue
    c = 'p' if 'p' in x else 'k'; v = P[k].get('p' if c == 'p' else 'kg')
    if not v or not x.get(c): continue
    a = x[c]
    if v['n'] >= 3 and .7 <= v['m'] / a <= 1.45: x[c] = round(v['m'], 2); x['n'] = v['n']; x['d'] = v['d']; x['b'] = round(v['q1'], 2); maj += 1
    elif v['n'] >= 3: ref += 1
    r = x[c]; E = {e: [round(m, 2), dt, n] for e, (n, m, dt) in v['ens'].items() if .62 <= m / r <= 1.65}
    if E: x['e'] = E
    b = P[k].get('pb' if c == 'p' else 'kgb')
    if b and b['n'] >= 3 and x.get('bio') and .7 <= b['m'] / x['bio'] <= 1.45: x['bio'] = round(b['m'], 2)
if maj < 40: sys.exit(f'Seulement {maj} prix utilisables : on garde les prix actuels.')
d['maj'] = X['maj']; json.dump(d, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
import datetime; json.dump({'maj': X['maj'], 'n': X['n'], 'depuis': str(datetime.date.today() - datetime.timedelta(days=365)), 'paires': X['paires']}, open('site/courses/enseignes.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(maj, 'prix mis à jour,', ref, 'refusés car trop différents')
