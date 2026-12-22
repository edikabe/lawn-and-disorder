# Comment fonctionne Drop It, Winston!

[Retour au guide du jeu](../README.md)

## Du code à la partie

Le navigateur exécute tout le jeu. Ouvrir localement `index.html` suffit. Pour reproduire une configuration de test par URL, lancer `python3 -m http.server 8080 --bind 127.0.0.1` à la racine puis ouvrir `http://127.0.0.1:8080/index.html?debug=1&day=7&plus=1`.

| Fichier | Responsabilité |
| --- | --- |
| [page.html](../src/page.html) et [style.css](../src/style.css) | Canevas de 480 × 300, menus, commandes tactiles et mise en page |
| [game.js](../src/game.js) | États du jeu, déplacements, chiens, météo, économie, sauvegarde, rendu, son et debug |
| [cats.js](../src/cats.js) | Choix des mouvements, trajectoires, origine des crottes et mouches |
| [robot.js](../src/robot.js) | Patrouille, choix d’une cible, recharge, aspiration et dessin |
| [bonuses.js](../src/bonuses.js) | Calendrier, tirage, durée, collecte et affichage des bonus rares |
| [build.py](../build.py) | Assemble les quatre scripts dans une portée commune, intègre le CSS, la police et sa licence, écrit les deux pages autonomes |
| [check.py](../tests/check.py) | Sert les pages générées à Chromium via Playwright et fait avancer la simulation par étapes |

Le dessin utilise Canvas 2D pour les sprites en pixels, les décors et les cinématiques. Les boutons et les dialogues restent des éléments HTML. Les événements de pointeur couvrent souris et tactile. Web Audio synthétise les bruitages à la demande.

## Boucle et interactions

`requestAnimationFrame` appelle `frame`. En partie normale, le pas de simulation est limité à 50 ms. En debug, un accumulateur avance par pas de 1/60 s. Une même graine reproduit les tirages, mais les décisions des chats dépendent aussi de la position de Walter.

- Chaque dépôt mémorise son origine, sa position, sa date et le moment où les chiens pourront le sentir. Les mouches apparaissent au bout de 2 s sur les dépôts encore convoités.
- Le robot peut partir 0,65 s avant la fin de sa recharge. Il doit être chargé et à 13 pixels ou moins pour encaisser le gain. Une cible disparue libère le robot.
- Winston vise la crotte accessible la plus proche parmi celles qui attirent les mouches, puis considère les autres. Biscuit cherche une autre cible, en privilégiant aussi les mouches. L’or passe avant tout.
- Le Pouic marque les cibles comme oubliées pour les deux chiens. Walter et le robot peuvent encore les ramasser. Le gros plan suspend le jardin et laisse 2,15 s pour utiliser un Pouic déjà chargé.

## Réglages d’équilibrage

Dans `difficulty`, le niveau effectif n correspond au jour en campagne normale et à 6 + 1,1 × jour en New Game+. Les vitesses sont exprimées en pixels du canevas par seconde.

| Réglage | Valeur de départ et évolution | Où intervenir |
| --- | --- | --- |
| Winston | 130 + 9 × (n − 1). Biscuit court à 86 % de cette vitesse. Les deux accélèrent en fin de manche. | `difficulty`, `update` |
| Délai avant détection | 0,34 − 0,02 × n, avec un minimum de 0,14 s pour une crotte ordinaire | `difficulty`, `dropPile` |
| Intervalle par chat | 1,48 × nombre de chats / (1 + 0,14 × (n − 1)) en secondes, modulé par le temps écoulé, le hasard et les comportements | `difficulty`, `nextMove`, `chooseMove` |
| Walter | 164 × (1 + 0,2 × rang des baskets) avant bonus | `moveWalter` |
| Boutique | Prix de base × 1,65 à la puissance du rang acquis, arrondi à l’entier supérieur | `items`, `price`, `extraRanks` |
| Bonus | Apparition entre 7 et 9 s les jours tirés, pendant 4 s | `rewardCalendar`, `planReward`, `spawnReward` |

Pour comparer deux réglages, conserver la campagne, le jour, la graine et les achats. Désactiver les bonus rares et modifier un seul paramètre. Par exemple, comparer les changements de direction au jour 7 avec puis sans crampons. Refaire la comparaison sur plusieurs graines avant de modifier les prix.

## Sauvegarde et maintenance

Le navigateur conserve la progression dans `localStorage.winstonGarden` et le meilleur nombre de crottes ramassées en une manche dans `winstonDailyBest`. Les pièces et les multiplicateurs augmentent le solde, sans gonfler ce record. Le calendrier des jours à bonus persiste lors des nouvelles tentatives. Le debug ne réécrit aucune de ces deux clés.

Les rangs sont enregistrés par position dans un tableau. Pour ajouter une amélioration, conserver l’ordre des entrées existantes, compléter `extraRanks` et prévoir la lecture des anciennes sauvegardes. Vérifier les plafonds des deux campagnes.

Après toute modification des sources, lancer [la génération et les tests](../README.md#modifier-le-jeu) puis inclure les deux HTML générés dans le commit. Les tests utilisent les pages générées. Tester avant de reconstruire risque donc de valider la version précédente.
