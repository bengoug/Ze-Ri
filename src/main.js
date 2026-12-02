// Ze-Ri — calculateur de jours (lunar-javascript) + personnalisation BaZi (@openfate/bazi-engine)
//
// Les deux paquets sont en CommonJS : on importe l'objet par défaut puis on
// déstructure, ce qui fonctionne avec la conversion faite par Vite.
import lunarPkg from 'lunar-javascript';
import baziPkg from '@openfate/bazi-engine';
import { traduireActivite } from './traductions.js';

const { Solar } = lunarPkg;
// Signatures vérifiées dans node_modules/@openfate/bazi-engine/dist/index.d.ts :
//   calculateBaziChart(input: BaziInput): BaziChart
//   detectInteractions(natal: NatalBranches, annualBranchOrContext?: string | InteractionContext): BranchInteraction[]
const { calculateBaziChart, detectInteractions } = baziPkg;

// ---------------------------------------------------------------------------
// Données de référence
// ---------------------------------------------------------------------------

const LIEUX = [
  { nom: 'Paris', longitude: 2.35, fuseau: 'Europe/Paris' },
  { nom: 'Lyon', longitude: 4.84, fuseau: 'Europe/Paris' },
  { nom: 'Marseille', longitude: 5.37, fuseau: 'Europe/Paris' },
  { nom: 'Bruxelles', longitude: 4.35, fuseau: 'Europe/Brussels' },
  { nom: 'Genève', longitude: 6.14, fuseau: 'Europe/Zurich' },
  { nom: 'Montréal', longitude: -73.57, fuseau: 'America/Toronto' },
  { nom: 'Pékin', longitude: 116.40, fuseau: 'Asia/Shanghai' },
  { nom: 'Shanghai', longitude: 121.47, fuseau: 'Asia/Shanghai' },
  { nom: 'Hong Kong', longitude: 114.17, fuseau: 'Asia/Hong_Kong' },
  { nom: 'Taipei', longitude: 121.56, fuseau: 'Asia/Taipei' },
  { nom: 'Singapour', longitude: 103.82, fuseau: 'Asia/Singapore' },
  { nom: 'Kuala Lumpur', longitude: 101.69, fuseau: 'Asia/Kuala_Lumpur' },
];

const NOMS_PILIERS = {
  year: 'Année', month: 'Mois', day: 'Jour', hour: 'Heure', annual: 'Jour choisi',
};

const ELEMENTS = { wood: 'Bois', fire: 'Feu', earth: 'Terre', metal: 'Métal', water: 'Eau' };

// Classement des types d'interaction renvoyés par detectInteractions()
const TYPES = {
  CLASH:            { nom: 'Chong 冲 — Clash',              nature: 'conflit' },
  PUNISHMENT:       { nom: 'Xing 刑 — Punition',            nature: 'conflit' },
  HARM:             { nom: 'Hai 害 — Nuisance',             nature: 'conflit' },
  DESTRUCTION:      { nom: 'Po 破 — Destruction',           nature: 'conflit' },
  COMBINATION_2:    { nom: 'Liu He 六合 — Combinaison',     nature: 'harmonie' },
  COMBINATION_HALF: { nom: 'Ban He 半合 — Demi-trine',      nature: 'harmonie' },
  TRINE:            { nom: 'San He 三合 — Trine',           nature: 'harmonie' },
  DIRECTIONAL:      { nom: 'San Hui 三会 — Directionnelle', nature: 'harmonie' },
};

const CLE_STOCKAGE = 'ze-ri-profil';

// ---------------------------------------------------------------------------
// Éléments du DOM
// ---------------------------------------------------------------------------

const $ = (id) => document.getElementById(id);
const formProfil = $('form-profil');
const champNaissanceDate = $('naissance-date');
const champNaissanceHeure = $('naissance-heure');
const champSexe = $('naissance-sexe');
const champLieu = $('naissance-lieu');
const champLongitude = $('naissance-longitude');
const champFuseau = $('naissance-fuseau');
const statutProfil = $('profil-statut');
const zoneBazi = $('bazi');
const champDate = $('date');
const zoneResultats = $('resultats');
const zoneImpact = $('impact');

/** Le BaZi calculé pour le profil enregistré (null tant qu'aucun profil). */
let chart = null;

// ---------------------------------------------------------------------------
// Utilitaires
// ---------------------------------------------------------------------------

const aujourdHui = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};

// "AAAA-MM-JJ" découpé à la main pour éviter le décalage UTC de new Date(string)
const lireDate = (valeur) => valeur.split('-').map(Number);

const erreur = (message) => `<p class="erreur">${message}</p>`;

// Activités Yi/Ji : traduction française + terme chinois d'origine
const tags = (items) => (items && items.length)
  ? '<ul class="tags">' + items.map((i) => `<li>${traduireActivite(i)} <span class="zh">${i}</span></li>`).join('') + '</ul>'
  : '<p class="vide">Aucune</p>';

function lireStockage() {
  try { return JSON.parse(localStorage.getItem(CLE_STOCKAGE)); } catch { return null; }
}
function ecrireStockage(profil) {
  try { localStorage.setItem(CLE_STOCKAGE, JSON.stringify(profil)); } catch { /* stockage indisponible */ }
}

// ---------------------------------------------------------------------------
// Formulaire : lieux et fuseaux
// ---------------------------------------------------------------------------

function remplirSelects() {
  champLieu.innerHTML = LIEUX.map((l, i) => `<option value="${i}">${l.nom}</option>`).join('')
    + '<option value="autre">Autre (saisie manuelle)</option>';

  let fuseaux = [];
  try { fuseaux = Intl.supportedValuesOf('timeZone'); } catch { /* ancien navigateur */ }
  const fuseauNavigateur = Intl.DateTimeFormat().resolvedOptions().timeZone;
  fuseaux = [...new Set([...LIEUX.map((l) => l.fuseau), fuseauNavigateur, ...fuseaux])].sort();
  champFuseau.innerHTML = fuseaux.map((f) => `<option value="${f}">${f}</option>`).join('');
}

function appliquerLieu() {
  const lieu = LIEUX[champLieu.value];
  if (!lieu) return; // "Autre" : l'utilisateur saisit longitude et fuseau
  champLongitude.value = lieu.longitude;
  champFuseau.value = lieu.fuseau;
}

// Modifier la longitude ou le fuseau à la main bascule sur "Autre"
function passerEnManuel() { champLieu.value = 'autre'; }

// ---------------------------------------------------------------------------
// Étape 3 : calcul et affichage du BaZi
// ---------------------------------------------------------------------------

function calculerBazi(profil) {
  const [year, month, day] = lireDate(profil.date);
  /** @type {import('@openfate/bazi-engine').BaziInput} */
  const input = { year, month, day, gender: profil.sexe, timezoneId: profil.fuseau };
  if (profil.heure) {
    const [hour, minute] = profil.heure.split(':').map(Number);
    input.hour = hour;
    input.minute = minute;
  }
  if (profil.longitude !== '' && profil.longitude != null) input.longitude = Number(profil.longitude);
  return calculateBaziChart(input);
}

function afficherBazi() {
  const p = chart.pillars;
  const carte = (cle, pilier) => {
    if (!pilier) {
      return `<div class="pillar"><div class="nom">${NOMS_PILIERS[cle]}</div><div class="gz">—</div><div class="info">heure inconnue</div></div>`;
    }
    return `<div class="pillar ${cle === 'day' ? 'jour-maitre' : ''}">
      <div class="nom">${NOMS_PILIERS[cle]}</div>
      <div class="gz">${pilier.stem}<br>${pilier.branch}</div>
      <div class="info">${ELEMENTS[pilier.element]} / ${ELEMENTS[pilier.branchElement]}</div>
      <div class="info">${pilier.stemTenGod}</div>
    </div>`;
  };

  const dm = chart.dayMaster;
  const tst = chart.solarTimeInfo;
  zoneBazi.innerHTML = `
    <div class="pillars">
      ${carte('year', p.year)}${carte('month', p.month)}${carte('day', p.day)}${carte('hour', p.hour)}
    </div>
    <div class="meta">
      Maître du jour : <strong>${dm.char}</strong> (${ELEMENTS[dm.element]} ${dm.polarity === 'yang' ? 'yang' : 'yin'})
      ${tst ? ` · Heure solaire vraie : <strong>${tst.trueSolarDateTime}</strong>` : ''}
    </div>`;
}

function enregistrerProfil(event) {
  event.preventDefault();
  const profil = {
    date: champNaissanceDate.value,
    heure: champNaissanceHeure.value,
    sexe: champSexe.value,
    lieu: champLieu.value,
    longitude: champLongitude.value,
    fuseau: champFuseau.value,
  };
  if (!profil.date) {
    zoneBazi.innerHTML = erreur('Indiquez une date de naissance.');
    return;
  }
  try {
    chart = calculerBazi(profil);
  } catch (e) {
    console.error(e);
    chart = null;
    zoneBazi.innerHTML = erreur('Impossible de calculer le BaZi : ' + e.message);
    statutProfil.textContent = '';
    return;
  }
  ecrireStockage(profil);
  afficherBazi();
  statutProfil.textContent = '✓ Profil enregistré';
  calculerJour(); // met à jour l'impact personnel pour le jour affiché
}

function chargerProfil() {
  const profil = lireStockage();
  if (!profil) { appliquerLieu(); return; }
  champNaissanceDate.value = profil.date || '';
  champNaissanceHeure.value = profil.heure || '';
  champSexe.value = profil.sexe || 'female';
  champLieu.value = profil.lieu ?? 'autre';
  champLongitude.value = profil.longitude ?? '';
  if (profil.fuseau) champFuseau.value = profil.fuseau;
  try {
    chart = calculerBazi(profil);
    afficherBazi();
  } catch (e) {
    console.error(e);
  }
}

// ---------------------------------------------------------------------------
// Étape 4 : infos du jour + impact personnel
// ---------------------------------------------------------------------------

function afficherInfosJour(lunar) {
  zoneResultats.innerHTML = `
    <section><h3>Date choisie</h3><p>${champDate.value} — ${lunar.toString()}</p></section>
    <section><h3>Pilier du jour</h3><p><strong>${lunar.getDayInGanZhi()}</strong> (${lunar.getDayGan()} + ${lunar.getDayZhi()})</p></section>
    <section><h3>Officier du jour (Jian Chu)</h3><p>${lunar.getZhiXing()}</p></section>
    <section><h3>Yi 宜 — activités favorables</h3>${tags(lunar.getDayYi())}</section>
    <section><h3>Ji 忌 — activités à éviter</h3>${tags(lunar.getDayJi())}</section>`;
}

function afficherImpact(lunar) {
  if (!chart) {
    zoneImpact.innerHTML = '<p class="vide">Enregistrez un profil de naissance pour voir l\'impact personnel.</p>';
    return;
  }

  const p = chart.pillars;
  const natal = { year: p.year.branch, month: p.month.branch, day: p.day.branch };
  if (p.hour) natal.hour = p.hour.branch;
  const brancheJour = lunar.getDayZhi();

  // Le jour choisi est passé comme branche "annual" (branche dynamique) ;
  // on ne garde que les interactions qui l'impliquent.
  const interactions = detectInteractions(natal, { annualBranch: brancheJour })
    .filter((i) => i.pillars.includes('annual'));

  const conflits = interactions.filter((i) => TYPES[i.type]?.nature === 'conflit');
  const harmonies = interactions.filter((i) => TYPES[i.type]?.nature === 'harmonie');
  const toucheJourNatal = (i) => i.pillars.includes('day');
  const conflitJourNatal = conflits.some(toucheJourNatal);

  let classe, texte;
  if (conflits.length && !harmonies.length) {
    classe = 'conflit';
    texte = conflitJourNatal
      ? '⚠️ Conflit avec votre pilier du jour (le plus personnel) — jour déconseillé pour vous.'
      : '⚠️ Conflit avec votre thème — prudence ce jour-là.';
  } else if (harmonies.length && !conflits.length) {
    classe = 'harmonie';
    texte = '✓ Harmonie avec votre thème — jour favorable pour vous.';
  } else if (conflits.length && harmonies.length) {
    classe = conflitJourNatal ? 'conflit' : 'mixte';
    texte = conflitJourNatal
      ? '⚠️ Influences mixtes, mais conflit avec votre pilier du jour — prudence.'
      : '◐ Influences mixtes : harmonies et conflits se combinent.';
  } else {
    classe = 'neutre';
    texte = '○ Aucune interaction de branches — jour neutre pour vous.';
  }

  const ligne = (i) => {
    const t = TYPES[i.type] || { nom: i.type, nature: '' };
    const piliers = i.pillars.filter((x) => x !== 'annual').map((x) => NOMS_PILIERS[x]).join(', ');
    const element = i.targetElement ? ` → ${ELEMENTS[i.targetElement]}` : '';
    return `<li class="${t.nature}">
      <strong>${t.nom}</strong> : ${i.branches.join(' ')}${element}<br>
      <small>avec votre pilier ${piliers} · ${i.description}</small>
    </li>`;
  };

  zoneImpact.innerHTML = `
    <div class="verdict ${classe}">${texte}</div>
    <p class="hint">Branche du jour choisi : <strong>${brancheJour}</strong> · Vos branches : ${
      Object.entries(natal).map(([k, v]) => `${NOMS_PILIERS[k]} ${v}`).join(' · ')}</p>
    ${interactions.length ? `<ul class="interactions">${interactions.map(ligne).join('')}</ul>` : ''}
    <p class="hint">Analyse des branches terrestres (地支) via @openfate/bazi-engine.</p>`;
}

function calculerJour() {
  if (!champDate.value) {
    zoneResultats.innerHTML = '<p class="vide">Choisissez une date.</p>';
    return;
  }
  try {
    const [a, m, j] = lireDate(champDate.value);
    const lunar = Solar.fromYmd(a, m, j).getLunar();
    afficherInfosJour(lunar);
    afficherImpact(lunar);
  } catch (e) {
    console.error(e);
    zoneResultats.innerHTML = erreur('Erreur pendant le calcul : ' + e.message);
  }
}

// ---------------------------------------------------------------------------
// Initialisation
// ---------------------------------------------------------------------------

remplirSelects();
chargerProfil();
champDate.value = aujourdHui();

champLieu.addEventListener('change', appliquerLieu);
champLongitude.addEventListener('input', passerEnManuel);
champFuseau.addEventListener('change', passerEnManuel);
formProfil.addEventListener('submit', enregistrerProfil);
$('calculer').addEventListener('click', calculerJour);
champDate.addEventListener('change', calculerJour);

calculerJour();
