# Drop It, Winston!

Walter a douze jours pour gagner la Pelouse d’or. Winston a repéré le buffet.

Ouvrir [index.html](index.html) dans un navigateur. Le jeu fonctionne hors ligne. La progression se conserve dans le stockage local du navigateur. Déplacer le fichier ou changer de navigateur peut changer le stockage utilisé.

## Jouer

- Clic ou toucher pour déplacer Walter. Les flèches et ZQSD fonctionnent aussi.
- Espace pour attirer le regard des chiens pendant deux secondes. Ils oublient les crottes ciblées, qui ne dégagent plus de vapeur. Walter peut toujours les ramasser. Si le jouet est chargé, on peut encore intervenir pendant le gros plan de la dernière bouchée.
- Échap pour mettre en pause ou reprendre.
- En New Game+, le voisin confie Biscuit à Walter. Les deux chiens partagent la même limite de bouchées. Récupérer deux os sur trois, puis les trois au jour 12. B lance un os pour distraire les deux chiens. L’os compte toujours pour l’objectif.

## Nerfs d’acier et bonus rares

La troisième bouchée fait perdre la journée par défaut. Chaque rang de Nerfs d’acier repousse cette limite d’une bouchée. Les deux premiers rangs coûtent 14 puis 24 crottes. Le troisième rang, réservé au New Game+, coûte 39 crottes.

Le premier bonus rare apparaît au jour 2 ou 3, puis chaque intervalle dure deux ou trois jours à chances égales. La sauvegarde conserve les jours tirés au sort. Chaque New Game+ reçoit un nouveau calendrier. Le bonus apparaît dans un cercle violet pendant quatre secondes.

| Bonus | Effet |
| --- | --- |
| Crotte dorée | Rapporte 10 crottes. Les chiens la visent en priorité. Le robot l’ignore. |
| Entrecôte | Occupe tous les chiens pendant cinq secondes. |
| Café | Double la vitesse de Walter pendant cinq secondes. |
| Aimant | Ramasse toutes les crottes présentes. |
| Dentifrice | Annule une bouchée. Apparaît seulement si une crotte a déjà été avalée. |
| Diamant | Double les gains de la journée, pièces comprises, en cas de victoire. |

## Tester l’équilibrage

Ouvrir [debug.html](debug.html), cliquer sur Debug à l’accueil ou presser F2. Le mode debug ne modifie ni la progression ni le record. Choisir la campagne, le jour, le nombre de crottes ramassées, les rangs et la graine. Le bouton « Voir la fin » ouvre directement le dénouement de la campagne sélectionnée.

- En mode automatique, le calendrier des bonus dépend de la graine et de la campagne. Le sélecteur Bonus rare permet de désactiver les bonus ou d’en forcer un après deux secondes. Pour le dentifrice, la manche de test commence avec une bouchée déjà comptée.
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
