// Ze Ri 擇日 — choix de l'action.
// Couche ajoutée par-dessus l'analyse personnelle de ze-ri.js : termes Yi/Ji,
// officier du jour (建除) et piliers sensibles propres à chaque action.
//
// Toutes les règles sont regroupées dans ACTIONS ci-dessous pour être ajustées facilement.
// Les tables d'officiers sont une synthèse des usages courants des almanachs.
import { analyserJour, POIDS_PILIER } from './ze-ri.js';
import { NOMS_PILIERS, traduireActivite, traduireDieu } from './traductions.js';

// ---------------------------------------------------------------------------
// Règles par action
// ---------------------------------------------------------------------------
//   groupe      : rubrique du menu
//   principaux  : activités Yi/Ji (lunar-javascript, LunarUtil.YI_JI) qui désignent l'action : elles décident.
//                 Liste vide = aucune activité du jour ne correspond (voir sansTerme)
//   secondaires : activités liées, en complément : elles ne décident que si aucun terme principal n'est listé
//   sansTerme   : explication affichée quand l'almanach du jour n'a pas d'activité correspondante
//   officiers   : 建除 favorables (bons) et défavorables (mauvais)
//   sensibles   : piliers où un 冲 (ou 天克地冲) est un conflit grave
//   chercheHe   : l'action recherche activement les combinaisons 合
//   finance     : applique la règle des Dix Dieux du jour (voir DIEUX_FINANCE)
//   poids       : importance des piliers natals pour le score personnel
//   note        : limite affichée sous le verdict
//
// Termes vérifiés sur 4 ans de jours : 见贵, 求财, 雇佣, 会友, 买车, 订婚, 立券交易 n'apparaissent
// jamais dans les listes du jour de lunar-javascript (seulement dans celles des heures).

const POIDS_PERSO = { day: 3, month: 2, year: 1, hour: 1 };
const POIDS_MAISON = { year: 3, month: 3, day: 2, hour: 1 };
const NOTE_DIRECTIONS = 'Les directions (三煞, 太岁) liées à l\'orientation du lieu ne sont pas prises en compte.';

export const GROUPES = ['Vie personnelle', 'Maison', 'Finance et affaires'];

export const ACTIONS = {
  general: {
    nom: 'Général (sans action)', article: '',
  },

  // --- Vie personnelle ---
  mariage: {
    groupe: 'Vie personnelle', nom: 'Mariage', article: 'pour un',
    principaux: ['嫁娶'], secondaires: ['订婚', '纳采', '问名', '订盟'],
    officiers: { bons: ['成', '开', '定'], mauvais: ['破', '危', '闭'] },
    sensibles: ['year', 'day'],
    poids: { year: 3, day: 3, month: 1, hour: 1 },
    note: 'La règle classique vérifie les deux mariés : seul le profil enregistré est analysé ici.',
  },
  voyage: {
    groupe: 'Vie personnelle', nom: 'Voyage', article: 'pour un',
    principaux: ['出行'], secondaires: ['乘船', '渡水'],
    officiers: { bons: ['成', '开'], mauvais: ['破', '危'] },
    sensibles: ['day'],
    poids: { day: 3, month: 1, year: 1, hour: 1 },
  },

  // --- Maison ---
  demenagement: {
    groupe: 'Maison', nom: 'Déménagement', article: 'pour un',
    principaux: ['移徙', '入宅'], secondaires: ['安床'],
    officiers: { bons: ['成', '开', '满'], mauvais: ['破', '危', '闭'] },
    sensibles: ['year', 'month'],
    poids: POIDS_MAISON,
    note: NOTE_DIRECTIONS,
  },
  travaux: {
    groupe: 'Maison', nom: 'Travaux', article: 'pour des',
    principaux: ['修造', '动土'], secondaires: ['起基', '上梁', '竖柱'],
    officiers: { bons: ['成', '开', '定'], mauvais: ['破', '危', '闭'] },
    sensibles: ['year', 'month'],
    poids: POIDS_MAISON,
    note: NOTE_DIRECTIONS,
  },
  demolition: {
    groupe: 'Maison', nom: 'Travaux — démolition', article: 'pour une', nomVerdict: 'Démolition',
    principaux: ['拆卸', '破屋', '坏垣', '破屋坏垣'], secondaires: [],
    officiers: { bons: ['破', '成', '开'], mauvais: ['危', '闭'] },
    sensibles: ['year', 'month'],
    poids: POIDS_MAISON,
    note: NOTE_DIRECTIONS,
  },

  // --- Finance et affaires ---
  signature: {
    groupe: 'Finance et affaires', nom: 'Signer un contrat / une transaction', article: 'pour', nomVerdict: 'signer un contrat',
    principaux: ['立券', '交易', '立券交易'], secondaires: ['订盟'],
    officiers: { bons: ['定', '成', '执'], mauvais: ['破', '危'] },
    sensibles: ['day'], chercheHe: true, finance: true,
    poids: POIDS_PERSO,
  },
  position: {
    groupe: 'Finance et affaires', nom: 'Ouvrir une position / investir', article: 'pour', nomVerdict: 'ouvrir une position',
    principaux: ['交易'], secondaires: ['纳财', '立券'],
    officiers: { bons: ['开', '成', '满'], mauvais: ['破', '危', '闭'] },
    sensibles: ['day'], finance: true,
    poids: POIDS_PERSO,
  },
  encaisser: {
    groupe: 'Finance et affaires', nom: 'Encaisser / recevoir un paiement', article: 'pour', nomVerdict: 'encaisser',
    principaux: ['纳财'], secondaires: ['交易'],
    officiers: { bons: ['收', '成', '满'], mauvais: ['破', '危'] },
    sensibles: ['day'], finance: true,
    poids: POIDS_PERSO,
  },
  livrer: {
    groupe: 'Finance et affaires', nom: 'Livrer / payer', article: 'pour', nomVerdict: 'livrer ou payer',
    principaux: ['出货财'], secondaires: ['交易', '开仓'],
    officiers: { bons: ['成', '开', '定'], mauvais: ['破', '危', '闭'] },
    sensibles: ['day'], finance: true,
    poids: POIDS_PERSO,
  },
  commerce: {
    groupe: 'Finance et affaires', nom: 'Lancer une activité / ouvrir un commerce', article: 'pour', nomVerdict: 'lancer une activité',
    principaux: ['开市'], secondaires: ['挂匾', '立券交易', '纳财'],
    officiers: { bons: ['开', '成', '满'], mauvais: ['破', '闭'] },
    sensibles: ['day'], chercheHe: true, finance: true,
    poids: POIDS_PERSO,
  },
  partenariat: {
    groupe: 'Finance et affaires', nom: 'Partenariat / alliance', article: 'pour un', nomVerdict: 'Partenariat',
    principaux: ['订盟'], secondaires: ['交易', '立券'],
    officiers: { bons: ['定', '成', '执'], mauvais: ['破', '危'] },
    sensibles: ['day'], chercheHe: true, finance: true,
    poids: POIDS_PERSO,
  },
  rendezvous: {
    groupe: 'Finance et affaires', nom: 'Rendez-vous client / investisseur', article: 'pour un', nomVerdict: 'Rendez-vous client',
    principaux: [], secondaires: ['会亲友'],
    sansTerme: '见贵 (rencontrer une personne importante) n\'existe que dans l\'almanach des heures : '
      + 'le verdict repose sur l\'officier, les Dix Dieux et vos piliers.',
    officiers: { bons: ['成', '开', '定'], mauvais: ['破', '危'] },
    sensibles: ['day'], chercheHe: true, finance: true,
    poids: POIDS_PERSO,
  },
  recrutement: {
    groupe: 'Finance et affaires', nom: 'Recrutement / embauche', article: 'pour un', nomVerdict: 'Recrutement',
    principaux: ['进人口'], secondaires: [],
    officiers: { bons: ['成', '定', '开'], mauvais: ['破', '危', '闭'] },
    sensibles: ['day'], finance: true,
    poids: POIDS_PERSO,
  },
};
// Remarque : 破土 concerne les tombes (premier coup de pioche funéraire), pas les travaux.

// Règle des Dix Dieux pour les actions financières : ce que le tronc du jour
// représente pour le Maître du jour.
export const DIEUX_FINANCE = {
  '偏财': { points: 2, etat: 'oui', texte: 'Richesse indirecte : gains opportunistes, transactions' },
  '正财': { points: 2, etat: 'oui', texte: 'Richesse directe : revenus réguliers, contrats stables' },
  '食神': { points: 1, etat: 'oui', texte: 'Expression : créativité, nouveaux produits' },
  '伤官': { points: 1, etat: 'oui', texte: 'Expression : innovation, mais attention aux règles' },
  '劫财': { points: -2, etat: 'non', texte: 'Rival : risque de pertes, concurrence, argent qui s\'échappe' },
  '七杀': { points: -2, etat: 'non', texte: 'Sept Tueurs : pression, risque élevé, décisions sous stress' },
};
const NOTE_FINANCE = 'Indication traditionnelle, complémentaire à l\'analyse de marché.';

const RIEN_DE_BON = '诸事不宜';
const RIEN_D_AUTRE = '馀事勿取';
const BONUS_OFFICIER = 2;

// ---------------------------------------------------------------------------
// Évaluation
// ---------------------------------------------------------------------------

/**
 * Analyse le jour pour une action.
 * @param {import('@openfate/bazi-engine').BaziChart} chart
 * @param {{ tronc: string, branche: string, yi: string[], ji: string[], officier: string }} jour
 * @param {keyof ACTIONS} cle
 */
export function analyserAction(chart, jour, cle) {
  const action = ACTIONS[cle] ?? ACTIONS.general;
  const analyse = analyserJour(chart, jour.tronc, jour.branche, action.poids ?? POIDS_PILIER);
  if (!action.principaux) return { action, analyse, verdict: analyse.verdict, controles: [] };

  const etiquette = `${action.article} ${action.nomVerdict ?? action.nom}`;
  // Les termes principaux décident ; les secondaires ne comptent que si aucun principal n'est listé.
  const dans = (liste, termes) => termes.filter((t) => liste.includes(t));
  const principauxYi = dans(jour.yi, action.principaux);
  const principauxJi = dans(jour.ji, action.principaux);
  const secondairesYi = principauxJi.length ? [] : dans(jour.yi, action.secondaires);
  const secondairesJi = principauxYi.length ? [] : dans(jour.ji, action.secondaires);
  const termesYi = principauxYi; // seul un terme principal rend l'action « dans les Yi »
  const termesJi = principauxJi.length ? principauxJi : secondairesJi;
  const rienDeBon = jour.yi.includes(RIEN_DE_BON) || jour.ji.includes(RIEN_DE_BON);
  // 馀事勿取 ne s'applique qu'aux actions qui ont un terme dans l'almanach du jour
  const rienDAutre = jour.yi.includes(RIEN_D_AUTRE) && action.principaux.length > 0;
  const officierBon = action.officiers.bons.includes(jour.officier);
  const officierMauvais = action.officiers.mauvais.includes(jour.officier);

  // Conflits graves : 冲 ou 天克地冲 sur un pilier sensible pour cette action
  const graves = analyse.constats.filter((c) => (c.type === 'CLASH' || c.type === 'CLASH_AND_CONTROL')
    && c.piliers.some((k) => action.sensibles.includes(k)));
  const pilierGrave = action.sensibles.find((k) => graves.some((c) => c.piliers.includes(k)));
  const harmonies = analyse.constats.filter((c) => c.nature === 'harmonie');
  const heJour = harmonies.some((c) => c.piliers.includes('day'));

  const liste = (t) => t.map((x) => `${x} ${traduireActivite(x)}`).join(', ');

  // --- Liste de contrôle ---
  const controles = [];
  if (termesJi.length) controles.push({ etat: 'non', critere: 'Yi / Ji', texte: `Dans les Ji : ${liste(termesJi)}` });
  else if (termesYi.length) controles.push({ etat: 'oui', critere: 'Yi / Ji', texte: `Dans les Yi : ${liste([...termesYi, ...dans(jour.yi, action.secondaires)])}` });
  else if (rienDeBon) controles.push({ etat: 'non', critere: 'Yi / Ji', texte: `${RIEN_DE_BON} — rien n'est favorable ce jour` });
  else if (rienDAutre) controles.push({ etat: 'non', critere: 'Yi / Ji', texte: `${RIEN_D_AUTRE} — l'action n'est pas dans les Yi, rien d'autre n'est conseillé` });
  else if (secondairesYi.length) controles.push({ etat: 'neutre', critere: 'Yi / Ji', texte: `Seulement des activités liées dans les Yi : ${liste(secondairesYi)} (l'action principale ${action.principaux.join(', ')} n'y est pas)` });
  else if (!action.principaux.length) controles.push({ etat: 'neutre', critere: 'Yi / Ji', texte: action.sansTerme });
  else controles.push({ etat: 'neutre', critere: 'Yi / Ji', texte: `Action absente des listes Yi et Ji (${action.principaux.join(', ')})` });

  controles.push({
    etat: officierBon ? 'oui' : officierMauvais ? 'non' : 'neutre',
    critere: 'Officier 建除',
    texte: `${jour.officier} — ${officierBon ? 'favorable' : officierMauvais ? 'défavorable' : 'neutre'} pour cette action`
      + ` (favorables : ${action.officiers.bons.join(' ')} ; à éviter : ${action.officiers.mauvais.join(' ')})`,
  });

  controles.push(graves.length
    ? { etat: 'non', critere: 'Conflits graves', texte: graves.map((c) => `${c.titre.split(' — ')[0]} avec votre pilier ${c.piliers.map((k) => NOMS_PILIERS[k]).join(' + ')}`).join(' · ') }
    : { etat: 'oui', critere: 'Conflits graves', texte: `Aucun 冲 avec ${action.sensibles.length > 1 ? 'vos piliers' : 'votre pilier'} ${action.sensibles.map((k) => NOMS_PILIERS[k]).join(' et ')}` });

  if (action.chercheHe) {
    controles.push(harmonies.length
      ? { etat: 'oui', critere: 'Harmonies 合', texte: `${harmonies.length} harmonie(s)${heJour ? ', dont avec votre pilier du Jour' : ''}` }
      : { etat: 'non', critere: 'Harmonies 合', texte: 'Aucune harmonie avec vos piliers (recherchée pour cette action)' });
  } else {
    controles.push({ etat: harmonies.length ? 'oui' : 'neutre', critere: 'Harmonies 合', texte: harmonies.length ? `${harmonies.length} harmonie(s)` : 'Aucune' });
  }

  // --- Score personnel ajusté par l'officier ---
  let score = analyse.score + (officierBon ? BONUS_OFFICIER : officierMauvais ? -BONUS_OFFICIER : 0);
  if (action.chercheHe && !harmonies.length) score -= 1;

  // --- Dix Dieux du jour (actions financières) ---
  if (action.finance) {
    const regle = DIEUX_FINANCE[analyse.dieuTronc];
    if (regle) score += regle.points;
    controles.push({
      etat: regle?.etat ?? 'neutre',
      critere: 'Dix Dieux (finance)',
      texte: `tronc ${jour.tronc} = ${analyse.dieuTronc} ${traduireDieu(analyse.dieuTronc)} — `
        + (regle ? `${regle.texte} (${regle.points > 0 ? '+' : ''}${regle.points})` : 'neutre pour l\'argent'),
    });
  }
  const inclus = [officierBon || officierMauvais ? 'officier' : '', action.finance && DIEUX_FINANCE[analyse.dieuTronc] ? 'Dix Dieux' : ''].filter(Boolean);
  controles.push({ etat: score >= 2 ? 'oui' : score <= -2 ? 'non' : 'neutre', critere: 'Score personnel', texte: `${score > 0 ? '+' : ''}${score} (analyse détaillée ci-dessous${inclus.length ? `, ${inclus.join(' et ')} inclus` : ''})` });

  // --- Ordre de décision ---
  let verdict;
  if (termesJi.length) {
    verdict = { classe: 'conflit', texte: `⚠️ Défavorable ${etiquette} — ${termesJi.join(', ')} dans les Ji du jour` };
  } else if (rienDeBon && !termesYi.length) {
    verdict = { classe: 'conflit', texte: `⚠️ Défavorable ${etiquette} — ${RIEN_DE_BON} (rien n'est favorable ce jour)` };
  } else if (graves.length) {
    verdict = { classe: 'conflit', texte: `⚠️ Défavorable ${etiquette} — ${graves[0].titre.split(' — ')[0]} avec votre pilier ${NOMS_PILIERS[pilierGrave]}` };
  } else if (termesYi.length && officierBon) {
    verdict = { classe: 'harmonie', texte: `✓ Favorable ${etiquette} — ${termesYi.join(', ')} dans les Yi, officier ${jour.officier}, aucun conflit grave` };
  } else if (rienDAutre && !termesYi.length) {
    verdict = { classe: 'mixte', texte: `◐ Non favorable ${etiquette} — l'action n'est pas dans les Yi (${RIEN_D_AUTRE})` };
  } else {
    const raisons = [
      termesYi.length ? `${termesYi.join(', ')} dans les Yi` : action.principaux.length ? 'action absente des Yi' : 'pas d\'activité correspondante dans l\'almanach du jour',
      `officier ${jour.officier}${officierMauvais ? ' défavorable' : officierBon ? ' favorable' : ''}`,
      `score ${score > 0 ? '+' : ''}${score}`,
    ].join(', ');
    // Sans l'action dans les Yi, un officier défavorable empêche un verdict favorable
    if (score >= 2 && !(officierMauvais && !termesYi.length)) verdict = { classe: 'harmonie', texte: `✓ Plutôt favorable ${etiquette} — ${raisons}` };
    else if (score <= -2) verdict = { classe: 'conflit', texte: `⚠️ Plutôt défavorable ${etiquette} — ${raisons}` };
    else verdict = { classe: 'mixte', texte: `◐ Mitigé ${etiquette} — ${raisons}` };
  }

  return { action, analyse, verdict, controles };
}

// ---------------------------------------------------------------------------
// Affichage
// ---------------------------------------------------------------------------

const ICONES = { oui: '✓', non: '✗', neutre: '–' };

export function renduControles(res) {
  if (!res.controles.length) return '';
  return `<ul class="controles">${res.controles.map((c) => `
      <li class="${c.etat}"><span class="ic">${ICONES[c.etat]}</span>
        <span><strong>${c.critere}</strong> · ${c.texte}</span></li>`).join('')}</ul>
    ${res.action.note ? `<p class="hint">ℹ️ ${res.action.note}</p>` : ''}
    ${res.action.finance ? `<p class="hint">ℹ️ ${NOTE_FINANCE}</p>` : ''}
    <h3 class="zr-sous-titre">Analyse personnelle détaillée</h3>`;
}
