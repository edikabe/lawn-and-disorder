# Lawn & Disorder — Le Trou de Trop

Walter a douze jours pour gagner la Pelouse d’or. Digby a repéré le buffet.

**[Télécharger la bêta v0.10.0-beta.1](https://github.com/edikabe/lawn-and-disorder/releases/download/v0.10.0-beta.1/index.html)** · [Jouer en ligne sur GitHub Pages](https://edikabe.github.io/lawn-and-disorder/)

Ouvrir le fichier `index.html` téléchargé dans un navigateur. Le jeu fonctionne hors ligne. La progression se conserve dans le stockage local du navigateur. Déplacer le fichier ou changer de navigateur peut changer le stockage utilisé.

![Walter interpelle Félix au crépuscule pendant que le robot turquoise patrouille](docs/jardin.png)

## Jouer

Dans « Nouvelle partie », donne un nom à ton teckel avant le générique (12 caractères maximum). Laisse le champ vide pour garder Digby. Valide avec Entrée ou le bouton à l’écran. Annuler ou appuyer sur Échap laisse ta partie intacte. Le nom est conservé en New Game+ ; le chien du voisin reste Biscuit.

Le générique de 22 secondes se passe avec le bouton à l’écran, Échap, Entrée ou Espace. Le prologue animé présente Walter, Félix et Digby. Le bouton « Jour 1 · Au jardin ! » lance la partie immédiatement. Avec une sauvegarde, « Continuer » ouvre la boutique du jour sauvegardé et « Revoir l’intro » rejoue la scène sans perdre la progression.

Après une victoire, « Jour X fini ! » affiche les trous restants et les gains du jour, bonus compris. La boutique ou le podium s’ouvre après 1,8 seconde. Pour passer directement à la suite, clique, touche l’écran ou appuie sur Entrée, Espace, Échap ou ✕.

Chaque journée dure **25 secondes**. Les chats recouvrent leurs crottes de terre. Repère le sommet qui dépasse et ramasse-les avant que Digby les déterre pour les manger. Chaque trou dans la pelouse coûte un cœur à Walter. Le coupable gratte pendant 0,72 seconde et laisse un trou jusqu’au soir, sauf si Walter le répare. Ces trous ne bloquent pas les déplacements. En New Game+, l’autre teckel continue sa course. Dans les six dernières secondes, les chiens accélèrent de 32 %. Après une défaite, tu peux dépenser tes gains et retenter le même jour. En haut, le panneau indique le jour et la météo, le réveil compte les secondes et la cagnotte affiche le solde disponible en boutique. Le bilan compte uniquement les trous encore visibles. Le cercle autour du canard indique la recharge du PouikPouik.

Chaque vrai dépôt s’accompagne d’un petit pet, plus discret quand le chat passe en douce. Les feintes restent silencieuses. Le jeu réduit le volume des cinq extraits de 6 dB à la lecture, sans modifier les autres bruitages.

Les répliques de Walter durent 3,6 secondes. L’Aspire-crottes commente sa prise de service et ses trouvailles dans des bulles turquoise de 3 secondes. Les personnages parlent chacun leur tour. Si un personnage ou un objet risque d’être caché, le bandeau inférieur prend le relais. Les alertes de jeu y sont prioritaires. Sur téléphone en paysage, guide Walter avec un doigt et appuie sur le PouikPouik avec le pouce droit. Le jouet se déclenche dès le contact.

- Clic ou toucher pour déplacer Walter. Les flèches et ZQSD fonctionnent aussi. Sur le terrain, une grande flèche jaune à double contour indique la position de la souris. Elle apparaît uniquement si le pointeur principal est précis et permet le survol. Elle reste masquée en mode tactile ou tant qu’une manette standard est détectée.
- **Maj** ou le bouton **Roulade** : Walter roule jusqu’à 120 pixels en 0,2 seconde et ramasse les crottes sur son trajet. Oriente-le avec les touches ou le stick, ou indique une destination en touchant la pelouse. Sans direction ni destination, il vise la crotte la plus proche ou roule devant lui si la pelouse est propre. La jauge se recharge en 6 secondes au départ.
- Espace pour attirer le regard des chiens pendant deux secondes au départ. Un cœur rouge bat au-dessus de chaque teckel pendant le PouikPouik. Les chiens oublient les crottes ciblées, qui ne dégagent plus de vapeur. Walter peut toujours les ramasser. Si le jouet est chargé, le bouton apparaît en bas à droite du gros plan pendant les 2,15 secondes où le sauvetage est possible.
- Quand un teckel s’apprête à creuser le trou de trop, le chrono se fige. Le jeu tire au hasard un des trois gros plans en excluant le précédent. Digby et Biscuit reniflent deux fois, se lèchent les babines avec des cœurs plein les yeux ou ouvrent grand la gueule. Si le sauvetage échoue, le gros plan se poursuit jusqu’au « GLOUPS ! ». Le jeu revient ensuite une seule fois au jardin pour montrer le dernier trou avant le bilan.
- Échap ou le bouton pause pour reprendre ou revenir au menu principal. Seul l’accueil propose « Nouvelle partie ». « Continuer » reprend la manche en pause tant que la page reste ouverte. Après rechargement, la partie reprend au dernier jour sauvegardé. Une nouvelle partie demande confirmation et conserve le record.
- Dans la boutique, « Retour au menu » ou Échap ferme l’écran sans lancer la journée. Les achats sont sauvegardés dès leur validation. En debug, le retour au menu quitte l’essai isolé.
- En New Game+ (*Double peine*), le voisin confie Biscuit à Walter. Les deux chiens partagent la même limite de trous. Récupérer deux os sur trois, puis les trois au jour 12. B lance un os pour distraire les deux chiens. L’os compte toujours pour l’objectif.

### Jouer à la manette

Connecte ta DualSense en USB ou Bluetooth, ouvre le jeu sur HTTPS ou `localhost`, puis appuie sur une touche de la manette. Son nom apparaît à l’accueil si le navigateur la reconnaît. Le clavier reste nécessaire pour saisir un nom personnalisé ; tu peux valider Digby directement à la manette.

| DualSense | Action |
| --- | --- |
| Stick gauche | Déplacer Walter à vitesse progressive |
| Croix directionnelle | Déplacer Walter à pleine vitesse |
| Stick ou croix dans les menus | Changer de sélection ; navigation en grille dans la boutique |
| ✕ | Valider, passer le générique ou utiliser le PouikPouik, même en gros plan |
| ○ | Roulade en jeu ; retour dans les menus, reprise en pause ou passage du générique |
| □ | Lancer un os en New Game+ |
| Options | Mettre en pause ou reprendre une manche |

Si la manette utilisée se déconnecte, le jeu suspend la manche ou le gros plan. Reconnecte-la et appuie sur Options, ou reprends avec le clavier ou la souris. Les autres manettes exposées par le navigateur en disposition standard utilisent les mêmes positions de boutons.

## Lire la pelouse

Félix commence seul. Moka, le chat brun au collier rose, arrive au jour 2, Plume au jour 4 et Olive au jour 7. Chaque crotte vient d’un chat, y compris la dorée. Garde un œil sur ce que le chat laisse derrière lui.

| Comportement | Indice |
| --- | --- |
| Feinte | Le chat s’accroupit, puis repart les pattes propres. |
| Cadeau furtif | Il dépose une crotte en pleine course, en silence. |
| Double service | Il remet ça un peu plus loin, environ 0,44 seconde après le premier dépôt. |
| Sprint de soulagement | Il accélère brusquement avant de se soulager. |

Après deux secondes, les mouches signalent une crotte qui traîne. Les chiens la préfèrent aux crottes fraîches ordinaires. Le PouikPouik fait disparaître les mouches des cibles oubliées. Profite du répit pour nettoyer ailleurs.

| Météo | Jours | Effet |
| --- | --- | --- |
| Grand soleil | 1, 4, 8 | Terrain sec |
| Crépuscule | 2, 6, 9, 11 | Terrain sec |
| Pluie | 3, 5, 10 | Walter glisse dans les virages |
| Averse | 7 | Glissade maximale |
| Apocalypse | 12 | Terrain sec, météorites décoratives |

## Boutique

Au stick, à la croix directionnelle ou avec les flèches du clavier, déplace-toi **à gauche ou à droite** pour changer de branche et **en haut ou en bas** pour choisir une amélioration dans la même branche. La sélection saute les achats impossibles et privilégie la même ligne. Valide avec ✕ ou Entrée.

L’arbre de compétences comporte quatre branches, Course, Collecte, PouikPouik et Pelouse. La Pelle aimantée apparaît après l’achat du premier rang de Pelle XXL. Les compétences à venir restent masquées jusqu’à leur jour de déblocage. Le New Game+ conserve les rangs et ouvre toutes les branches dès le premier jour.

Une crotte ordinaire vaut 1. Un petit sac turquoise déjà rempli et noué rapporte 4 et disparaît après 3 secondes. Digby, Biscuit et le robot le laissent tranquille. Chaque achat augmente le prix du rang suivant. Les plafonds indiquent les rangs disponibles en campagne normale puis en New Game+.

| Achat | Premier prix | Plafonds | Effet |
| --- | ---: | ---: | --- |
| Baskets turbo | 6 | 5 / 7 | +20 % de la vitesse de base par rang |
| Roulade express | 8 | 3 / 4 | −1 s de recharge par rang, jusqu’à 3 s en campagne et 2 s en New Game+ |
| Pelle XXL | 5 | 5 / 7 | +10 pixels de portée par rang, à partir de 19 |
| Pelle aimantée | 60 | 1 / 1 | Les sacs, bonus et os d’or se ramassent dans le rayon de la Pelle XXL |
| Super PouikPouik | 8 | 4 / 5 | −1 seconde par rang sur les 6 secondes d’attente après le réveil |
| Aspire-crottes | 18 | 4 / 5 | Un robot qui se recharge en 7 secondes au rang 1, puis 1 seconde de moins par rang |
| Crampons | 9 | 3 / 4 | Dès le jour 3, réduisent la glissade, la suppriment au rang 3 et ajoutent 15 % de vitesse sur sol mouillé au rang 4 |
| Nerfs d’acier | 14 | 2 / 3 | +1 trou toléré par rang |
| Pouik prolongé | 10 | 3 / 4 | +0,5 seconde de distraction par rang, jusqu’à 3,5 secondes puis 4 en New Game+ |
| Main verte | 16 | 2 / 3 | Dès le jour 8, répare un trou par jour en 1,5 s, puis 1 s et enfin 0,75 s en New Game+ |

**Comment reboucher un trou ?** Avec Main verte, arrête Walter sur un trou marqué d’une pousse. Attends que le cercle se remplisse. Si Walter repart trop tôt, la progression retombe à zéro et la réparation reste disponible. Le sac de graines reste indépendant.

**Quand réutiliser le PouikPouik ?** Au départ, le jouet distrait les chiens pendant 2 secondes et redevient disponible 6 secondes après leur réveil. Pouik prolongé allonge la distraction. Super PouikPouik réduit l’attente après le réveil. Au maximum en New Game+, les chiens restent attentifs 4 secondes puis repartent pendant 1 seconde avant le prochain PouikPouik.

**Où est le robot ?** Sur la capture, cherche les deux yeux turquoise à gauche de Walter. Pendant la recharge, il patrouille. Quand sa jauge est presque pleine, il fonce vers une crotte et affiche « +1 » en l’aspirant au contact. Si tu le devances, il garde sa charge. Les rangs suivants accélèrent ce même robot.

## Nerfs d’acier et bonus rares

Walter craque au troisième trou par défaut. Chaque rang de Nerfs d’acier lui permet de supporter un trou de plus. Les deux premiers rangs coûtent 14 puis 24 crottes. Le troisième rang, réservé au New Game+, coûte 39 crottes.

Le premier bonus rare apparaît au jour 2 ou 3, puis chaque intervalle dure deux ou trois jours à chances égales. La sauvegarde conserve les jours tirés au sort. Chaque New Game+ reçoit un nouveau calendrier. Le bonus apparaît dans un cercle violet pendant quatre secondes.

| Bonus | Effet |
| --- | --- |
| Crotte dorée | Rapporte 10 crottes. Les chiens la visent en priorité. Le robot l’ignore. |
| Entrecôte | Occupe tous les chiens pendant cinq secondes. |
| Café | Double la vitesse de Walter pendant cinq secondes. |
| Aimant | Ramasse toutes les crottes présentes. |
| Sac de graines | Apparaît seulement si la pelouse est abîmée. Ramasse le sac pour reboucher automatiquement le trou le plus ancien et récupérer un cœur. |
| Diamant | Double les gains de la journée, sacs compris, en cas de victoire. |

## Les deux campagnes

Gagne le jour 12 pour décrocher la Pelouse d’or. En New Game+, tu conserves ton solde et tes achats. Les quatre chats sont là dès le premier jour et Biscuit essaie de viser une autre crotte que Digby. Les os apparaissent après 1, 8 et 15 secondes. En lancer un détourne les deux chiens pendant 1,85 seconde.

<details>
<summary>Comment voir la véritable fin ?</summary>

Termine la finale du New Game+ avec les trois os et sans atteindre la limite de trous. Choisis « Regarder sous la coupe » pour découvrir ce que Félix avait enterré. Tu peux ensuite relancer un New Game+.

</details>

## Tester l’équilibrage

Lancer `npm run dev:debug` ou ouvrir [debug.html](debug.html). Seuls ces lancements donnent accès au bouton Debug à l’accueil et au raccourci F2. En mode normal, même `?debug=1` reste sans effet. Le mode debug ne modifie ni la progression ni le record. Choisir la campagne, le jour, le nombre de crottes ramassées, les rangs et la graine. Le bouton « Voir la fin » ouvre directement le dénouement de la campagne sélectionnée.

- En mode automatique, le calendrier des bonus dépend de la graine et de la campagne. Le sélecteur Bonus rare permet de désactiver les bonus ou d’en forcer un après deux secondes. Pour le sac de graines, la manche de test commence avec un trou et un cœur en moins.
- « Premier mouvement de Félix » force une seule action. Pour bien la voir, choisis le jour 1 et désactive les bonus. Pour observer le robot, essaie le jour 4 avec Aspire-crottes au rang 1.
- R relance le test avec ses paramètres de départ.
- F2 revient aux réglages. « Accueil » recharge le jeu normal.
- La graine fixe les tirages de la simulation. Les variantes du gros plan sont tirées indépendamment et peuvent changer quand tu relances le même essai. Le comportement des chats dépend aussi des déplacements du joueur.

Pour présélectionner le jour 7 en New Game+, ouvrir `debug.html?day=7&plus=1` depuis un serveur local.

## Stack technique

Le jeu est écrit en **TypeScript strict**. Canvas 2D dessine le jardin et les personnages. HTML et CSS gèrent les menus, Web Audio les bruitages et le navigateur la sauvegarde. Vite produit deux pages autonomes, jouables sans installer Node.js.

Le [guide technique](docs/technique.md) explique le découpage des modules, la physique, les sauvegardes et les réglages de difficulté.

## Modifier le jeu

Avec [Mise](https://mise.jdx.dev/), lance ces commandes à la racine du dépôt. Le fichier [mise.toml](mise.toml) sélectionne Node.js 24 et délègue les tâches aux scripts de [package.json](package.json).

```sh
mise trust
mise install
mise run setup
mise run dev
```

Ouvre l’adresse affichée par Vite. Pour tester la journée 7 en New Game+, lance `mise run dev:debug` et ajoute `?day=7&plus=1` à l’adresse ouverte. Le serveur lit les sources dans `src/`. Le stockage local dépend de l’adresse utilisée.

Pour lister les tâches, utilise `mise tasks`. Tu peux aussi exécuter directement les commandes npm avec Node.js 22.12 ou 24.

| Mise | npm | Utilité |
| --- | --- | --- |
| `mise run setup` | `npm ci` | Installe les dépendances à partir de `package-lock.json` |
| `mise run dev` | `npm run dev` | Lance Vite. Les alias `mise run start` et `npm start` fonctionnent aussi |
| `mise run dev:debug` | `npm run dev:debug` | Lance Vite et ouvre le menu debug dans le navigateur |
| `mise run typecheck` | `npm run typecheck` | Vérifie les types TypeScript |
| `mise run build` | `npm run build` | Vérifie les types et régénère `index.html` et `debug.html` à la racine |
| `mise run test` | `npm test` | Lance les tests Vitest une fois |
| `mise run test:watch` | `npm run test:watch` | Relance les tests pendant les modifications |
| `mise run lint` | `npm run lint` | Analyse les sources avec Biome |
| `mise run format` | `npm run format` | Formate les sources sur disque |
| `mise run fix` | `npm run fix` | Applique les corrections sûres de Biome, organise les imports et formate les sources |
| `mise run check` | `npm run check` | Vérifie le lint, les imports et le formatage, puis lance les tests unitaires et le build avec vérification des types |
| `mise run test:e2e` | `npm run test:e2e` | Reconstruit les pages puis joue les scénarios Chromium avec Playwright |

[Biome](biome.json) contrôle le TypeScript, le CSS et les fichiers JSON de configuration. Les pages HTML générées et le fichier de verrouillage npm restent hors de son périmètre.

Pour les scénarios Chromium, installe Playwright pour Python dans un environnement virtuel. Cette étape est facultative pour le développement et les tests Vitest.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
npm run test:e2e
```

Modifie les sources dans `src/`, puis versionne les deux pages générées avec les sources. Vite utilise `dist/` comme répertoire intermédiaire.

La police Jersey 10 est distribuée sous [SIL Open Font License 1.1](assets/OFL.txt).

## Crédits audio

[« Farts // pieruja »](https://freesound.org/people/YleArkisto/sounds/425594/) de YleArkisto ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), via [Wikimedia Commons, Zache](https://commons.wikimedia.org/wiki/File:425594_ylearkisto_farts-pieruja.wav) ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)). Adaptation pour Félix et les autres chats en cinq extraits raccourcis, filtrés, accélérés et équilibrés en volume, avec fondus. Le fichier `assets/felix.wav` contient ces extraits en mono à 16 kHz.
