# Drop It, Winston!

Walter a douze jours pour gagner la Pelouse d’or. Winston a repéré le buffet.

Ouvrir [index.html](index.html) dans un navigateur. Le jeu fonctionne hors ligne. La progression se conserve dans le stockage local du navigateur. Déplacer le fichier ou changer de navigateur peut changer le stockage utilisé.

## Jouer

- Clic ou toucher pour déplacer Walter. Les flèches et ZQSD fonctionnent aussi.
- Espace pour attirer le regard des chiens pendant deux secondes. Ils oublient les crottes ciblées, qui ne dégagent plus de vapeur. Walter peut toujours les ramasser. Si le jouet est chargé, on peut encore intervenir pendant le gros plan de la troisième bouchée.
- Échap pour mettre en pause ou reprendre.
- En New Game+, le voisin confie Biscuit à Walter. Trois crottes avalées au total font perdre la journée. Récupérer deux os sur trois, puis les trois au jour 12. B lance un os pour distraire les deux chiens. L’os compte toujours pour l’objectif.

## Tester l’équilibrage

Ouvrir [debug.html](debug.html), cliquer sur Debug à l’accueil ou presser F2. Le mode debug ne modifie ni la progression ni le record. Choisir la campagne, le jour, le nombre de crottes ramassées, les rangs et la graine. Le bouton « Voir la fin » ouvre directement le dénouement de la campagne sélectionnée.

- R relance le test avec ses paramètres de départ.
- F2 revient aux réglages. « Accueil » recharge le jeu normal.
- La graine fixe la suite de nombres aléatoires. Le comportement des chats dépend aussi des déplacements du joueur.

Pour présélectionner le jour 7 en New Game+, ouvrir `index.html?debug=1&day=7&plus=1` depuis un serveur local.

## Modifier le jeu

Les sources sont dans `src/`. Le script Python intègre le HTML, le CSS, le JavaScript et la police dans deux fichiers autonomes. Modifier les sources, puis régénérer et versionner les deux fichiers HTML.

```sh
python3 build.py
node --check src/game.js
```

Pour exécuter les tests dans Chromium avec Playwright pour Python, depuis un environnement virtuel au choix

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/check.py
```

La police Jersey 10 est distribuée sous [SIL Open Font License 1.1](assets/OFL.txt).
