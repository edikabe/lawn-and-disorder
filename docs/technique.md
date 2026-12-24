# Comment fonctionne Lawn & Disorder — Le Trou de Trop

[Retour au guide du jeu](../README.md)

## Du code à la partie

Le point d’entrée de développement est [src/index.html](../src/index.html). Vite y charge les modules TypeScript et la feuille de style. En production, le plugin `offlinePages` intègre le JavaScript, le CSS, la police et sa licence dans chaque page. L’inclusion directe du script permet de jouer avec `file://`.

| Module | Responsabilité |
| --- | --- |
| [model.ts](../src/model.ts) | Types des personnages, cibles, bonus et réglages de test |
| [game.ts](../src/game.ts) | Boucle de jeu, transitions, entrées, boutique, événements sonores et coordination des systèmes |
| [rules.ts](../src/rules.ts) | Difficulté, météo, prix et plafonds des améliorations |
| [credits.ts](../src/credits.ts) | Cartons du générique, gros plan de Digby et musique originale synchronisée avec Web Audio |
| [prout.ts](../src/prout.ts) | Cinq extraits enregistrés, intégrés dans les pages autonomes et lus par Web Audio |
| [motion.ts](../src/motion.ts) | Distances, limites du jardin, mouvement de Walter et adhérence |
| [tumble.ts](../src/tumble.ts) | Trajectoire de la roulade, recharge et collecte entre deux images |
| [pad-icons.ts](../src/pad-icons.ts) | Pictogrammes SVG des boutons selon la disposition de la manette, sans police externe |
| [gamepad.ts](../src/gamepad.ts) | Lecture de la Gamepad API adaptée de Kiko : profils, zone morte radiale de 18 %, détection des pressions et navigation sans répétition |
| [cats.ts](../src/cats.ts) et [dogs.ts](../src/dogs.ts) | Trajectoires et comportements des chats, mouches, choix des cibles par les chiens |
| [dig.ts](../src/dig.ts) | Couverture des crottes, animation des teckels et projection des mottes |
| [gardening.ts](../src/gardening.ts) | Jour de déblocage, durée et interruption du rebouchage manuel |
| [robot.ts](../src/robot.ts) | Patrouille, interception, recharge et collecte au contact |
| [bonuses.ts](../src/bonuses.ts) | Catalogue et calendrier des bonus |
| [render.ts](../src/render.ts) et [effects.ts](../src/effects.ts) | Sprites, décors, cinématique, météo et objets animés |
| [hud.ts](../src/hud.ts) et [speech.ts](../src/speech.ts) | Dessin des indicateurs, placement des bulles et repli en bordure de terrain |
| [debug.ts](../src/debug.ts) | Formulaire de test et prévisualisation du calendrier |
| [save.ts](../src/save.ts) | Validation et migration des données lues dans le navigateur |
| [vite.config.ts](../vite.config.ts) | Configuration Vite et fabrication des deux pages hors ligne |

### Pourquoi garder la physique dans le jeu ?

Les personnages se dirigent vers une cible dans un rectangle. Les ramassages dépendent d’une distance et les deux teckels s’écartent légèrement quand ils se croisent. Sur terrain mouillé, la vitesse rejoint progressivement la consigne. Les crampons réduisent ce délai. Ces règles tiennent dans quelques fonctions déterministes. Un moteur de corps rigides deviendrait utile si le jardin accueillait des objets à pousser, des obstacles complexes ou des rebonds en chaîne.

### Comment tester une règle ?

Les modules de simulation acceptent leurs données directement, sans accès au DOM. Par exemple, `stepRobot` reçoit le robot, les crottes, le rang, l’heure et le pas de temps. La fonction déplace le robot, retire sa prise et la renvoie. Le jeu crédite alors Walter et joue le son. On peut ainsi vérifier la recharge sans ouvrir de navigateur.

- Les [tests Vitest](../src/__tests__) contrôlent les règles et les transitions des acteurs à partir de positions et de temps connus. Les tirages sont injectés dans les fonctions qui en ont besoin.
- Les [scénarios Playwright](../tests/check.py) pilotent le jeu généré dans Chromium. Ils suspendent `requestAnimationFrame` pour faire avancer la partie pas à pas. Ces tests accèdent aux noms du script assemblé. Si tu renommes une fonction qu’ils utilisent, adapte les scénarios avec elle.
- Vite transforme les fichiers TypeScript. La commande de build lance aussi `tsc --noEmit` pour vérifier les types avant la génération.

## Boucle et interactions

`requestAnimationFrame` appelle `frame`. En partie normale, le pas de simulation est limité à 50 ms. En debug, un accumulateur avance par pas de 1/60 s. Une même graine reproduit les tirages, mais les décisions des chats dépendent aussi de la position de Walter.

- Chaque dépôt mémorise son origine, sa position, sa date et le moment où les chiens pourront le sentir. Les mouches apparaissent au bout de 2 s sur les dépôts encore convoités.
- Le robot peut partir 0,65 s avant la fin de sa recharge. Il doit être chargé et à 13 pixels ou moins pour encaisser le gain. Une cible disparue libère le robot.
- Digby vise la crotte accessible la plus proche parmi celles qui attirent les mouches, puis considère les autres. Biscuit cherche une autre cible, en privilégiant aussi les mouches. L’or passe avant tout.
- Le PouikPouik marque les cibles comme oubliées pour les deux chiens. Walter et le robot peuvent encore les ramasser. Le gros plan suspend le jardin et laisse 2,15 s pour utiliser un PouikPouik déjà chargé.

## Réglages d’équilibrage

Dans `difficulty`, le niveau effectif n correspond au jour en campagne normale et à 6 + 1,1 × jour en New Game+. Les vitesses sont exprimées en pixels du canevas par seconde.

| Réglage | Valeur de départ et évolution | Où intervenir |
| --- | --- | --- |
| Digby | 130 + 9 × (n − 1). Biscuit court à 86 % de cette vitesse. Les deux accélèrent en fin de manche. | `difficulty`, `update` |
| Délai avant détection | 0,34 − 0,02 × n, avec un minimum de 0,14 s pour une crotte ordinaire | `difficulty`, `dropPile` |
| Intervalle par chat | 1,48 × nombre de chats / (1 + 0,14 × (n − 1)) en secondes, modulé par le temps écoulé, le hasard et les comportements | `difficulty`, `nextMove`, `chooseMove` |
| Walter | 164 × (1 + 0,2 × rang des baskets) avant bonus | `moveWalter` |
| Roulade | 120 px en 0,2 s, recharge de 6 s moins le rang de Roulade express. Le chronomètre est suspendu en pause et en gros plan. | `Tumble`, `tumbleCycle` |
| PouikPouik | Durée de 2 s + 0,5 s par rang de Pouik prolongé. Le délai entre deux activations ajoute à cette durée 6 s moins le rang de Super PouikPouik. | `squeakDuration`, `squeakCycle` |
| Boutique | Prix de base × 1,65 à la puissance du rang acquis, arrondi à l’entier supérieur | `items`, `upgradePrice`, `extraRanks` |
| Bonus | Apparition entre 7 et 9 s les jours tirés, pendant 4 s | `rewardCalendar`, `planReward`, `spawnReward` |

Pour comparer deux réglages, conserver la campagne, le jour, la graine et les achats. Désactiver les bonus rares et modifier un seul paramètre. Par exemple, comparer les changements de direction au jour 7 avec puis sans crampons. Refaire la comparaison sur plusieurs graines avant de modifier les prix.

## Sauvegarde et maintenance

Le champ `dogName` de `winstonGarden` est facultatif à la lecture. Le format reste rétrocompatible : un nom absent ou invalide devient « Digby » sans modifier les autres données. Le prochain enregistrement écrit le nom normalisé.

Le navigateur conserve la progression dans `localStorage.winstonGarden` et le meilleur nombre de crottes ramassées en une manche dans `winstonDailyBest`. Les sacs noués et les multiplicateurs augmentent le solde, sans gonfler ce record. Le calendrier des jours à bonus persiste lors des nouvelles tentatives. Le debug ne réécrit aucune de ces deux clés.

Les rangs sont enregistrés par position dans un tableau. Roulade express occupe l’indice 9. `readCampaign` complète les anciens tableaux avec des zéros, sans déplacer les achats existants. Pour ajouter une amélioration, conserver l’ordre des entrées existantes, ajouter son indice à une branche de `branches`, compléter `extraRanks` et prévoir la lecture des anciennes sauvegardes. Vérifier les plafonds des deux campagnes.

Après toute modification des sources, lancer [la génération et les tests](../README.md#modifier-le-jeu) puis inclure les deux HTML générés dans le commit. Les tests utilisent les pages générées. Tester avant de reconstruire risque donc de valider la version précédente.
