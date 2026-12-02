// Ze Ri 擇日 — comparaison du pilier du jour choisi avec les 4 piliers du BaZi.
//
// Branches : detectInteractions() de @openfate/bazi-engine (冲 合 刑 害 破, trines…).
// Troncs   : règles classiques codées ici (天干五合, 天干相冲, relation Wu Xing).
// Piliers  : 伏吟 (pilier identique) et 天克地冲 (tronc contrôlé + branche en clash).
import baziPkg from '@openfate/bazi-engine';
import { NOMS_PILIERS, ELEMENTS, INTERACTIONS, traduireDieu, infoDieu } from './traductions.js';

const { detectInteractions, calculateTenGod, getMainQi, STEM_TO_ELEMENT, BRANCH_TO_ELEMENT } = baziPkg;

const PILIERS = ['year', 'month', 'day', 'hour'];

// Importance de chaque pilier natal : le jour (vous-même) compte le plus, puis le mois (la saison).
export const POIDS_PILIER = { day: 3, month: 2, year: 1, hour: 1 };

// Poids de chaque type d'interaction (positif = harmonie, négatif = conflit)
export const POIDS_TYPE = {
  CLASH: -2, PUNISHMENT: -1, HARM: -1, DESTRUCTION: -1,
  COMBINATION_2: 2, TRINE: 2, DIRECTIONAL: 2, COMBINATION_HALF: 1,
  STEM_COMBINATION: 1, STEM_CLASH: -1, CLASH_AND_CONTROL: -3, REPETITION: 0,
};

// 天干五合 : paires de troncs qui se combinent, avec l'élément produit
const STEM_COMBINATIONS = [
  { troncs: ['甲', '己'], element: 'earth' },
  { troncs: ['乙', '庚'], element: 'metal' },
  { troncs: ['丙', '辛'], element: 'water' },
  { troncs: ['丁', '壬'], element: 'wood' },
  { troncs: ['戊', '癸'], element: 'fire' },
];
// 天干相冲 : les 4 paires classiques (戊 et 己, au centre, n'ont pas de clash)
const STEM_CLASHES = [['甲', '庚'], ['乙', '辛'], ['丙', '壬'], ['丁', '癸']];

// Cycles Wu Xing
const ENGENDRE = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };
const CONTROLE = { wood: 'earth', earth: 'water', water: 'fire', fire: 'metal', metal: 'wood' };

const paire = (liste, a, b) => liste.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

/** Relation Wu Xing entre l'élément du jour et un élément natal (informative). */
export function relationElements(jour, natal) {
  if (jour === natal) return { code: '比和', texte: 'même élément' };
  if (ENGENDRE[jour] === natal) return { code: '生', texte: 'le jour nourrit' };
  if (ENGENDRE[natal] === jour) return { code: '泄', texte: 'nourrit le jour' };
  if (CONTROLE[jour] === natal) return { code: '克', texte: 'le jour contrôle' };
  return { code: '耗', texte: 'contrôle le jour' };
}

/**
 * Compare le pilier du jour (tronc + branche) au thème.
 * @param {import('@openfate/bazi-engine').BaziChart} chart
 * @param {string} tronc  tronc du jour choisi (ex. '乙')
 * @param {string} branche branche du jour choisi (ex. '亥')
 * @param {Record<string, number>} [poids] importance de chaque pilier natal (dépend de l'action)
 */
export function analyserJour(chart, tronc, branche, poids = POIDS_PILIER) {
  const p = chart.pillars;
  const dm = chart.dayMaster.char;
  const elTronc = STEM_TO_ELEMENT[tronc];
  const elBranche = BRANCH_TO_ELEMENT[branche];
  const constats = []; // { type, nature, piliers[], titre, detail, points }

  const ajouter = (type, piliers, titre, detail) => {
    const poidsPilier = Math.max(...piliers.map((k) => poids[k]));
    const points = POIDS_TYPE[type] * poidsPilier;
    const nature = points > 0 ? 'harmonie' : points < 0 ? 'conflit' : 'vigilance';
    constats.push({ type, nature, piliers, titre, detail, points });
  };

  // --- Branches : interactions détectées par le moteur ---
  const natal = {};
  for (const k of PILIERS) if (p[k]) natal[k] = p[k].branch;
  const brancheClashs = new Set();
  // Regroupement : le moteur liste chaque occurrence séparément (ex. 寅午戌 deux fois
  // si le thème a deux 午). Un groupe à plusieurs piliers natals n'est compté qu'une fois,
  // et un demi-trine inclus dans un trine complet n'est pas recompté.
  const groupes = new Map();
  for (const i of detectInteractions(natal, { annualBranch: branche })) {
    if (!i.pillars.includes('annual')) continue;
    const piliers = i.pillars.filter((x) => x !== 'annual');
    const cle = piliers.length > 1 ? `${i.type}:${[...i.branches].sort().join('')}` : i.id;
    const g = groupes.get(cle);
    if (g) piliers.forEach((k) => g.piliers.add(k));
    else groupes.set(cle, { ...i, piliers: new Set(piliers) });
  }
  const liste = [...groupes.values()];
  const trines = liste.filter((i) => i.type === 'TRINE');
  const interactionsJour = liste.filter((i) => !(i.type === 'COMBINATION_HALF'
    && trines.some((t) => i.branches.every((br) => t.branches.includes(br))
      && [...i.piliers].every((k) => t.piliers.has(k)))));

  for (const i of interactionsJour) {
    const piliers = PILIERS.filter((k) => i.piliers.has(k));
    const t = INTERACTIONS[i.type] || { nom: i.type };
    const element = i.targetElement ? ` → ${ELEMENTS[i.targetElement]}` : '';
    ajouter(i.type, piliers, t.nom, `${i.branches.join(' ')}${element}`);
    if (i.type === 'CLASH') piliers.forEach((k) => brancheClashs.add(k));
  }

  // --- Troncs et piliers entiers : règles classiques ---
  const parPilier = {};
  for (const k of PILIERS) {
    const x = p[k];
    if (!x) continue;
    const rel = relationElements(elTronc, x.element);
    parPilier[k] = { pilier: x, relation: rel };

    const combo = STEM_COMBINATIONS.find((c) => c.troncs.includes(tronc) && c.troncs.includes(x.stem) && tronc !== x.stem);
    if (combo) {
      const avecDm = k === 'day' ? ' — avec votre Maître du jour' : '';
      ajouter('STEM_COMBINATION', [k], 'Tian Gan He 天干合 — Combinaison des troncs',
        `${tronc} ${x.stem} → ${ELEMENTS[combo.element]}${avecDm}`);
    }
    if (paire(STEM_CLASHES, tronc, x.stem)) {
      ajouter('STEM_CLASH', [k], 'Tian Gan Chong 天干冲 — Clash des troncs', `${tronc} ${x.stem}`);
    }
    // 天克地冲 : les troncs se contrôlent ET les branches se clashent
    const controle = CONTROLE[elTronc] === x.element || CONTROLE[x.element] === elTronc;
    if (controle && brancheClashs.has(k)) {
      ajouter('CLASH_AND_CONTROL', [k], 'Tian Ke Di Chong 天克地冲 — Choc total',
        `${tronc}${branche} contre ${x.ganZhi} : tronc contrôlé et branche en clash`);
    }
    if (x.stem === tronc && x.branch === branche) {
      ajouter('REPETITION', [k], 'Fu Yin 伏吟 — Pilier identique',
        `${x.ganZhi} se répète : énergie amplifiée, à surveiller`);
    }
  }

  // --- Ce que représente le jour pour vous (Dix Dieux) ---
  const dieuTronc = calculateTenGod(dm, tronc);
  const dieuBranche = calculateTenGod(dm, getMainQi(branche));

  // --- Verdict ---
  const score = constats.reduce((s, c) => s + c.points, 0);
  const severe = constats.some((c) => c.type === 'CLASH_AND_CONTROL'
    || (c.type === 'CLASH' && c.piliers.includes('day')));
  let verdict;
  if (severe && score < 0) verdict = { classe: 'conflit', texte: '⚠️ Jour défavorable pour vous — conflit direct avec votre thème.' };
  else if (severe) verdict = { classe: 'mixte', texte: '◐ Jour mitigé — un conflit important compense les harmonies.' };
  else if (score >= 2) verdict = { classe: 'harmonie', texte: '✓ Jour favorable pour vous — le jour s\'harmonise avec votre thème.' };
  else if (score <= -2) verdict = { classe: 'conflit', texte: '⚠️ Jour plutôt défavorable pour vous — prudence.' };
  else if (constats.some((c) => c.points !== 0)) verdict = { classe: 'mixte', texte: '◐ Jour mitigé — influences faibles ou qui s\'équilibrent.' };
  else verdict = { classe: 'neutre', texte: '○ Jour neutre pour vous — aucune interaction marquante.' };

  return { tronc, branche, elTronc, elBranche, dieuTronc, dieuBranche, constats, parPilier, score, verdict, poids };
}

// ---------------------------------------------------------------------------
// Affichage
// ---------------------------------------------------------------------------

const dieu = (zh) => `<span title="${infoDieu(zh)}">${zh} ${traduireDieu(zh)}</span>`;
const car = (zh, el) => `<span class="car el-${el}">${zh}</span>`;

/**
 * @param {ReturnType<typeof analyserJour>} a
 * @param {{ verdict?: {classe: string, texte: string}, entete?: string }} [options]
 *   verdict : remplace le verdict général (ex. verdict d'une action) ; entete : HTML inséré sous le verdict
 */
export function renduAnalyse(a, { verdict = a.verdict, entete = '' } = {}) {
  const constatsDe = (k) => a.constats.filter((c) => c.piliers.includes(k));
  const signe = (n) => (n > 0 ? `+${n}` : `${n}`);

  const cartes = PILIERS.map((k) => {
    const info = a.parPilier[k];
    if (!info) {
      return `<div class="zr-pilier inconnu"><div class="zr-nom">${NOMS_PILIERS[k]}</div><p class="vide">Heure inconnue</p></div>`;
    }
    const x = info.pilier;
    const liste = constatsDe(k);
    return `<div class="zr-pilier${k === 'day' ? ' maitre' : ''}">
      <div class="zr-nom">${NOMS_PILIERS[k]} <small>×${a.poids[k]}</small></div>
      <div class="zr-gz">${car(x.stem, x.element)}${car(x.branch, x.branchElement)}</div>
      <div class="zr-rel" title="Relation Wu Xing des troncs">${info.relation.code} <small>${info.relation.texte}</small></div>
      ${liste.length ? `<ul>${liste.map((c) => `<li class="${c.nature}" title="${c.titre}">${c.titre.split(' — ')[0].split(' ').pop()}</li>`).join('')}</ul>`
        : '<p class="vide">Rien de marquant</p>'}
    </div>`;
  }).join('');

  const details = a.constats.length
    ? `<ul class="interactions">${a.constats.map((c) => `
        <li class="${c.nature}"><strong>${c.titre}</strong> <span class="pts">${signe(c.points)}</span><br>
        <small>${c.piliers.map((k) => NOMS_PILIERS[k]).join(' + ')} · ${c.detail}</small></li>`).join('')}</ul>`
    : '';

  return `
    <div class="verdict ${verdict.classe}">${verdict.texte}</div>
    ${entete}
    <div class="zr-jour">
      <div class="zr-gz grand">${car(a.tronc, a.elTronc)}${car(a.branche, a.elBranche)}</div>
      <div>Pour vous, ce jour apporte :<br>
        tronc ${a.tronc} = <strong>${dieu(a.dieuTronc)}</strong> · branche ${a.branche} = <strong>${dieu(a.dieuBranche)}</strong></div>
    </div>
    <div class="zr-grille">${cartes}</div>
    ${details}
    <p class="hint">Score : <strong>${signe(a.score)}</strong> (harmonies − conflits, pondérés : ${PILIERS.map((k) => `${NOMS_PILIERS[k]} ×${a.poids[k]}`).join(', ')}).
      Branches via @openfate/bazi-engine ; troncs (五合, 相冲), 天克地冲 et 伏吟 selon les règles classiques.
      Relation des troncs : 比和 même élément · 生 le jour vous nourrit · 泄 vous nourrissez le jour · 克 le jour vous contrôle · 耗 vous contrôlez le jour.</p>`;
}
