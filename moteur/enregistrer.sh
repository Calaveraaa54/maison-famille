#!/usr/bin/env bash
# Garde un seul enregistrement du robot : le suivant remplace le précédent, le dépôt ne grossit pas sans fin.
set -eu
MSG='Mise à jour des annonces'; BR=$(git rev-parse --abbrev-ref HEAD)
git config user.name 'veille-maison'; git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -A donnees site/data
if [ "$(git log -1 --format=%s)" = "$MSG" ]; then git commit -q --amend --no-edit --date=now --allow-empty; else git commit -q -m "$MSG" --allow-empty; fi
git push -q --force-with-lease origin "$BR" && exit 0
# Quelqu'un a modifié le dépôt pendant la recherche : on repart de sa version et on y ajoute nos données.
T=$(mktemp -d); cp -r donnees "$T/donnees"; cp -r site/data "$T/data"
git fetch -q --depth 2 origin "$BR"; git reset -q --hard FETCH_HEAD
rm -rf donnees site/data; cp -r "$T/donnees" donnees; cp -r "$T/data" site/data
git add -A donnees site/data; git commit -q -m "$MSG" --allow-empty; git push -q origin "$BR"
