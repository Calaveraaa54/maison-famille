#!/usr/bin/env bash
# Garde un seul enregistrement du robot : le suivant remplace le précédent, le dépôt ne grossit pas sans fin.
set -eu
MSG='Mise à jour des annonces'; BR=$(git rev-parse --abbrev-ref HEAD)
git config user.name 'veille-maison'; git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
# Photos en double : seules les nouvelles sont comparées. Un souci ici ne bloque jamais l'enregistrement.
(npm install --no-save --no-package-lock --silent sharp && timeout 900 node moteur/doublons.mjs --minutes=12; rm -rf node_modules) || true
X=''; for f in empreintes.json site/doublons.json; do [ -f "$f" ] && X="$X $f"; done
git add -A donnees site/data $X
if [ "$(git log -1 --format=%s)" = "$MSG" ]; then git commit -q --amend --no-edit --date=now --allow-empty; else git commit -q -m "$MSG" --allow-empty; fi
git push -q --force-with-lease origin "$BR" && exit 0
# Quelqu'un a modifié le dépôt pendant la recherche : on repart de sa version et on y ajoute nos données.
T=$(mktemp -d); cp -r donnees "$T/donnees"; cp -r site/data "$T/data"; for f in $X; do cp "$f" "$T/$(basename "$f")"; done
git fetch -q --depth 2 origin "$BR"; git reset -q --hard FETCH_HEAD
rm -rf donnees site/data; cp -r "$T/donnees" donnees; cp -r "$T/data" site/data; for f in $X; do cp "$T/$(basename "$f")" "$f"; done
git add -A donnees site/data $X; git commit -q -m "$MSG" --allow-empty; git push -q origin "$BR"
