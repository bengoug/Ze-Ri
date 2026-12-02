# Ze-Ri 择日

Calculateur de jours (Yi / Ji, pilier du jour, officier Jian Chu) avec analyse
personnalisée selon le BaZi de naissance.

## Lancer le projet

Prérequis : [Node.js](https://nodejs.org) 20 ou plus récent.

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5173 dans le navigateur.

## Version en ligne

Le site est publié automatiquement sur GitHub Pages à chaque mise à jour de `main` :
https://bengoug.github.io/Ze-Ri/

> Depuis le passage à Vite, ouvrir `index.html` par double-clic ne fonctionne
> plus : il faut passer par `npm run dev` (ou `npm run build` puis `npm run preview`).

## Bibliothèques

- [lunar-javascript](https://github.com/6tail/lunar-javascript) : calendrier lunaire, Yi/Ji, Jian Chu.
- [@openfate/bazi-engine](https://github.com/openfate-ai/bazi-engine) : 4 piliers avec heure solaire vraie, interactions de branches (冲, 合, 刑, 害, 破).

## Idées pour plus tard

### Yong Shen 用神 — méthode par la force (mise de côté)

Objectif : déterminer l'élément utile du thème, puis l'utiliser dans le Ze Ri
(« ce jour apporte / détruit votre élément utile »).

**Méthode retenue pour une première version : les 3 acquis 三得**, qualitative,
sans coefficients inventés :

| Critère | Question | Données |
|---|---|---|
| 得令 la saison | Le Maître du jour est-il 旺 ou 相 dans le mois de naissance ? | Branche du mois + table 旺相休囚死 |
| 得地 la racine | Son élément (ou sa mère) est-il présent dans les branches, troncs cachés compris ? | `hiddenStems` |
| 得势 le soutien | Les autres troncs le soutiennent-ils (比劫, 印) plus qu'ils ne l'affaiblissent (食伤, 财, 官杀) ? | `stemTenGod` |

- 2 ou 3 critères → **fort** → Yong Shen = enfant (食伤), Autorité (官杀) ou Richesse (财).
- 0 ou 1 critère → **faible** → Yong Shen = mère (印) ou même élément (比劫).
- Afficher le détail (« 得令 ✓ 得地 ✓ 得势 ✗ → fort ») et signaler les cas extrêmes
  (structures suiveuses 从格) et les combinaisons transformantes (合化) sans les traiter.
- Parallèle MTC : 虚则补其母，实则泻其子.

Table des 5 états selon la saison (élément de la saison = 旺) :
旺 élément de la saison · 相 celui qu'elle engendre · 休 celui qui l'engendre ·
囚 celui qui la contrôle · 死 celui qu'elle contrôle.

Données nécessaires : **@openfate/bazi-engine uniquement** (+ cette table).
Évolution possible : score à points pour les cas limites, avec les jours de
commandement 人元司令 pour pondérer les troncs cachés.

### BaZi complet — niveau 1 (données déjà dans lunar-javascript)

- Liu Nian dans chaque Da Yun, Xiao Yun 小运
- Tai Yuan 胎元, Ming Gong 命宫, Shen Gong 身宫
- Option « heure 子 à 23h » (`dayBoundaryMode: 'ZI_HOUR_23'` de bazi-engine)

### Autres pistes

- Interactions des troncs (天干五合, chocs) avec le Maître du jour
- Étoiles symboliques 神煞 (天乙贵人, 桃花, 驿马, 文昌…)
- Choix de l'action (mariage, déménagement…) pour adapter le verdict du jour
- Vue calendrier du mois
- Liu Nian / Liu Yue du jour choisi (attention : changement d'année à Li Chun)
