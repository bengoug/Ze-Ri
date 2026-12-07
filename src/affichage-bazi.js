// Affichage complet du thème BaZi renvoyé par calculateBaziChart()
// (types : node_modules/@openfate/bazi-engine/dist/types.d.ts → BaziChart)
import {
  NOMS_PILIERS, ELEMENTS, ELEMENTS_ZH, STADES, ANIMAUX, INTERACTIONS,
  traduireDieu, infoDieu,
} from './traductions.js';

const ORDRE = ['year', 'month', 'day', 'hour'];
const pad = (n) => String(n).padStart(2, '0');
const heure = (c) => (c.hour == null ? 'heure inconnue' : `${pad(c.hour)}:${pad(c.minute ?? 0)}`);
const date = (c) => `${pad(c.day)}/${pad(c.month)}/${c.year}`;

/** Caractère coloré selon son élément */
const car = (zh, element, taille = '') =>
  `<span class="car el-${element} ${taille}" title="${ELEMENTS[element]} ${ELEMENTS_ZH[element]}">${zh}</span>`;

const dieu = (zh) => `<span class="dieu" title="${infoDieu(zh)}">${zh}<small>${traduireDieu(zh)}</small></span>`;

function tableauPiliers(p) {
  const cellule = (cle, rendu) => ORDRE.map((k) => {
    const pilier = p[k];
    const classe = k === 'day' ? ' class="maitre"' : '';
    return `<td${classe}>${pilier ? rendu(pilier) : (cle === 'tronc' ? '—' : '')}</td>`;
  }).join('');

  const lignes = [
    ['Dix Dieux', 'dieu', (x) => dieu(x.stemTenGod)],
    ['Tronc 天干', 'tronc', (x) => `${car(x.stem, x.element, 'grand')}<small>${ELEMENTS[x.element]} ${x.stemPolarity}</small>`],
    ['Branche 地支', 'branche', (x) => `${car(x.branch, x.branchElement, 'grand')}<small>${ELEMENTS[x.branchElement]}</small>`],
    ['Troncs cachés 藏干', 'caches', (x) => x.hiddenStems.map((h) =>
      `<div class="cache${h.isMain ? ' principal' : ''}">${car(h.stem, h.element)} ${dieu(h.tenGod)}</div>`).join('')],
    ['Nayin 纳音', 'nayin', (x) => x.naYin],
    ['Stade 长生', 'stade', (x) => `${x.growthStage}<small>${STADES[x.growthStage] ?? ''}</small>`],
    ['Vide 空亡', 'vide', (x) => x.voidBranches.join(' ')],
  ];

  return `<div class="table-scroll"><table class="bazi">
    <thead><tr><th></th>${ORDRE.map((k) =>
      `<th${k === 'day' ? ' class="maitre"' : ''}>${NOMS_PILIERS[k]}${p[k] ? '' : '<small>inconnue</small>'}</th>`).join('')}</tr></thead>
    <tbody>${lignes.map(([titre, cle, rendu]) =>
      `<tr class="l-${cle}"><th>${titre}</th>${cellule(cle, rendu)}</tr>`).join('')}</tbody>
  </table></div>`;
}

// Répartition d'une branche entre ses troncs cachés (qi principal en premier)
const PARTS_CACHES = { 1: [1], 2: [0.7, 0.3], 3: [0.6, 0.3, 0.1] };

/** Pourcentages entiers dont la somme fait exactement 100 (plus forts restes). */
function pourcents(valeurs) {
  const total = Object.values(valeurs).reduce((a, b) => a + b, 0) || 1;
  const bruts = Object.entries(valeurs).map(([k, v]) => [k, (v / total) * 100]);
  const res = Object.fromEntries(bruts.map(([k, v]) => [k, Math.floor(v)]));
  let reste = 100 - Object.values(res).reduce((a, b) => a + b, 0);
  bruts.sort((a, b) => (b[1] % 1) - (a[1] % 1))
    .forEach(([k]) => { if (reste > 0) { res[k]++; reste--; } });
  return res;
}

function equilibreElements(p) {
  const vide = () => ({ wood: 0, fire: 0, earth: 0, metal: 0, water: 0 });
  // 1) Caractères visibles : 4 troncs + 4 branches, 1 point chacun
  const visibles = vide();
  // 2) Pondéré : tronc = 1 point ; branche = 1 point réparti sur ses troncs cachés
  const ponderes = vide();
  let nb = 0;
  for (const k of ORDRE) {
    const x = p[k];
    if (!x) continue;
    visibles[x.element]++; visibles[x.branchElement]++; nb += 2;
    ponderes[x.element] += 1;
    const caches = [...x.hiddenStems].sort((a, b) => b.isMain - a.isMain);
    const parts = PARTS_CACHES[caches.length] || caches.map(() => 1 / caches.length);
    caches.forEach((h, i) => { ponderes[h.element] += parts[i]; });
  }
  const pv = pourcents(visibles);
  const pp = pourcents(ponderes);
  return `<div class="elements">${Object.keys(visibles).map((el) => `
    <div class="el-ligne">
      <span class="el-nom">${car(ELEMENTS_ZH[el], el)} ${ELEMENTS[el]}</span>
      <span class="barre"><span class="bg-${el}" style="width:${pp[el]}%"></span></span>
      <span class="el-n"><strong>${pp[el]} %</strong><small>visible ${pv[el]} %</small></span>
    </div>`).join('')}</div>
    <p class="hint">Pourcentage principal : chaque tronc compte 1 point et chaque branche 1 point réparti entre
    ses troncs cachés (qi principal 60–100 %). « Visible » : simple comptage des ${nb} caractères affichés.
    La force de la saison (mois de naissance) n'est pas prise en compte.</p>`;
}

function interactionsNatales(liste) {
  if (!liste.length) return '<p class="vide">Aucune interaction entre vos branches.</p>';
  return `<ul class="interactions">${liste.map((i) => {
    const t = INTERACTIONS[i.type] || { nom: i.type, nature: '' };
    const element = i.targetElement ? ` → ${ELEMENTS[i.targetElement]}` : '';
    return `<li class="${t.nature}"><strong>${t.nom}</strong> : ${i.branches.join(' ')}${element}<br>
      <small>${i.pillars.map((x) => NOMS_PILIERS[x]).join(' + ')} · ${i.description}</small></li>`;
  }).join('')}</ul>`;
}

function daYun(dy) {
  const annee = new Date().getFullYear();
  return `<p class="hint">Sens ${dy.isForward ? 'direct (progressif)' : 'inverse (rétrograde)'} · début à ${dy.startAge} ans (${dy.startDate})</p>
    <div class="dayun">${dy.cycles.map((c) => {
      const actuel = annee >= c.startYear && annee <= c.endYear;
      return `<div class="cycle${actuel ? ' actuel' : ''}">
        <div class="ages">${c.startAge}–${c.endAge} ans</div>
        <div class="gz">${c.stem}<br>${c.branch}</div>
        <div class="dieux">${dieu(c.stemTenGod)}${dieu(c.branchTenGod)}</div>
        <div class="ages">${c.startYear}–${c.endYear}</div>
        ${actuel ? '<div class="badge">en cours</div>' : ''}
      </div>`;
    }).join('')}</div>`;
}

export function renduBazi(chart) {
  const p = chart.pillars;
  const dm = chart.dayMaster;
  const cal = chart.calendar;
  const tst = chart.solarTimeInfo;
  const lunaire = `${cal.lunar.isLeapMonth ? 'mois intercalaire ' : ''}${cal.lunar.month}e mois, ${cal.lunar.day}e jour (${cal.lunar.year})`;

  return `
    <div class="resume">
      <div class="dm">
        ${car(dm.char, dm.element, 'tres-grand')}
        <div><strong>Maître du jour</strong><br>${ELEMENTS[dm.element]} ${dm.polarity} (${dm.pinyin})</div>
      </div>
      <dl>
        <dt>Naissance (heure civile)</dt><dd>${date(cal.civilSolar)} à ${heure(cal.civilSolar)}</dd>
        ${tst ? `<dt>Heure solaire vraie</dt><dd>${tst.trueSolarDateTime}
          <small>(longitude ${tst.longitudeCorrectionMinutes >= 0 ? '+' : ''}${tst.longitudeCorrectionMinutes.toFixed(1)} min,
          équation du temps ${tst.equationOfTimeMinutes >= 0 ? '+' : ''}${tst.equationOfTimeMinutes.toFixed(1)} min)</small></dd>` : ''}
        <dt>Date lunaire</dt><dd>${lunaire}</dd>
        <dt>Signe</dt><dd>${cal.zodiac} ${ANIMAUX[cal.zodiac] ?? ''}</dd>
      </dl>
    </div>

    ${tableauPiliers(p)}

    <h3>Équilibre des 5 éléments</h3>
    ${equilibreElements(p)}

    <h3>Interactions dans votre thème</h3>
    ${interactionsNatales(chart.interactions)}

    <h3>Da Yun 大运 — cycles de 10 ans</h3>
    ${daYun(chart.daYun)}`;
}
