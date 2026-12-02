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
