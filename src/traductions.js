// Traduction française des activités Yi 宜 / Ji 忌 renvoyées par lunar-javascript.
// La liste couvre les 142 termes de LunarUtil.YI_JI (lunar-javascript 1.7.7).

export const ACTIVITES = {
  // Rites et spiritualité
  '祭祀': 'Rites aux ancêtres',
  '祈福': 'Prier pour la bénédiction',
  '求嗣': 'Prier pour avoir un enfant',
  '开光': 'Consacrer une statue',
  '塑绘': 'Sculpter ou peindre une statue',
  '齐醮': 'Cérémonie taoïste',
  '斋醮': 'Cérémonie taoïste de jeûne',
  '沐浴': 'Bain rituel, purification',
  '酬神': 'Remercier les divinités',
  '造庙': 'Construire un temple',
  '祀灶': 'Offrande au dieu du foyer',
  '焚香': 'Brûler de l\'encens',
  '谢土': 'Remercier le dieu de la terre',
  '出火': 'Déplacer l\'autel',
  '安香': 'Installer l\'autel familial',
  '普渡': 'Cérémonie pour les âmes errantes',
  '雕刻': 'Sculpture, gravure',

  // Mariage et famille
  '嫁娶': 'Mariage',
  '订婚': 'Fiançailles',
  '纳采': 'Présents de demande en mariage',
  '问名': 'Demande en mariage',
  '纳婿': 'Accueillir un gendre',
  '归宁': 'Visite de la mariée à ses parents',
  '安床': 'Installer un lit',
  '合帐': 'Préparer la chambre nuptiale',
  '冠笄': 'Rite de passage à l\'âge adulte',
  '订盟': 'Conclure un accord',
  '进人口': 'Accueillir un nouveau membre',
  '分居': 'Séparer le foyer',
  '会亲友': 'Recevoir famille et amis',
  '会友': 'Voir des amis',

  // Soins du corps
  '裁衣': 'Couper des vêtements',
  '挽面': 'Épilation du visage',
  '开容': 'Soins du visage',
  '理发': 'Coupe de cheveux',
  '剃头': 'Se raser la tête',
  '整手足甲': 'Couper les ongles',
  '针灸': 'Acupuncture',
  '求医': 'Consulter un médecin',
  '治病': 'Se soigner',
  '求医疗病': 'Consulter et se soigner',
  '探病': 'Rendre visite à un malade',

  // Funérailles
  '修坟': 'Réparer une tombe',
  '启钻': 'Exhumation',
  '破土': 'Creuser une tombe',
  '安葬': 'Enterrement',
  '立碑': 'Ériger une stèle',
  '成服': 'Prendre le deuil',
  '除服': 'Quitter le deuil',
  '开生坟': 'Préparer sa future tombe',
  '合寿木': 'Fabriquer un cercueil',
  '入殓': 'Mise en bière',
  '移柩': 'Déplacer le cercueil',
  '行丧': 'Funérailles',

  // Maison et construction
  '入宅': 'Emménager',
  '移徙': 'Déménager',
  '安门': 'Poser une porte',
  '修门': 'Réparer une porte',
  '修造': 'Travaux, rénovation',
  '起基': 'Poser les fondations',
  '动土': 'Début de travaux',
  '起基动土': 'Fondations et terrassement',
  '上梁': 'Poser la poutre faîtière',
  '竖柱': 'Dresser les piliers',
  '定磉': 'Poser les socles des piliers',
  '开柱眼': 'Percer les trous des piliers',
  '作梁': 'Fabriquer les poutres',
  '伐木做梁': 'Abattre du bois pour les poutres',
  '穿屏扇架': 'Monter cloisons et charpente',
  '架马': 'Monter l\'échafaudage',
  '盖屋': 'Couvrir le toit',
  '合脊': 'Fermer le faîtage',
  '盖屋合脊': 'Couvrir le toit et le faîtage',
  '造屋': 'Construire une maison',
  '拆卸': 'Démolition',
  '破屋': 'Démolir une maison',
  '坏垣': 'Abattre un mur',
  '破屋坏垣': 'Démolir maison et murs',
  '补垣': 'Réparer un mur',
  '修饰垣墙': 'Ravaler les murs',
  '作灶': 'Construire la cuisine',
  '开厕': 'Creuser des latrines',
  '作厕': 'Construire des toilettes',
  '造仓': 'Construire un entrepôt',
  '造仓库': 'Construire un entrepôt',
  '造畜稠': 'Construire un enclos à bétail',
  '扫舍': 'Grand ménage',
  '解除': 'Nettoyage, purification',
  '塞穴': 'Boucher les trous',
  '断蚁': 'Éliminer les termites',

  // Eau, terrain et travaux publics
  '开井开池': 'Creuser un puits ou un bassin',
  '掘井': 'Creuser un puits',
  '开池': 'Creuser un bassin',
  '开渠': 'Creuser un canal',
  '作陂放水': 'Construire une digue, lâcher l\'eau',
  '放水': 'Lâcher l\'eau, irriguer',
  '筑堤': 'Construire une digue',
  '造桥': 'Construire un pont',
  '平治道涂': 'Réparer les routes',
  '伐木': 'Abattre des arbres',

  // Commerce et argent
  '开市': 'Ouvrir un commerce',
  '挂匾': 'Accrocher une enseigne',
  '纳财': 'Encaisser de l\'argent',
  '求财': 'Rechercher la fortune',
  '开仓': 'Ouvrir l\'entrepôt',
  '出货财': 'Livrer des marchandises',
  '交易': 'Transaction',
  '立券': 'Signer un contrat',
  '立券交易': 'Signer un contrat, commercer',
  '置产': 'Acheter un bien immobilier',
  '买车': 'Acheter un véhicule',
  '雇佣': 'Embaucher',

  // Artisanat et production
  '安机械': 'Installer des machines',
  '安机': 'Installer une machine',
  '造车器': 'Fabriquer véhicules et outils',
  '经络': 'Tissage, filage',
  '酝酿': 'Brassage, fermentation',
  '作染': 'Teinture',
  '鼓铸': 'Fonte des métaux',
  '造船': 'Construire un bateau',
  '安碓磑': 'Installer meule et mortier',

  // Nature, agriculture et animaux
  '栽种': 'Planter, semer',
  '割蜜': 'Récolter le miel',
  '取渔': 'Pêcher',
  '结网': 'Fabriquer des filets',
  '牧养': 'Élevage',
  '纳畜': 'Acquérir des animaux',
  '教牛马': 'Dresser des animaux',
  '捕捉': 'Capturer les nuisibles',
  '畋猎': 'Chasser',

  // Études, travail et déplacements
  '习艺': 'Apprendre un art ou un métier',
  '入学': 'Entrer à l\'école',
  '见贵': 'Rencontrer une personne influente',
  '赴任': 'Prendre un nouveau poste',
  '词讼': 'Procès, litige',
  '出行': 'Voyager',
  '乘船': 'Prendre le bateau',
  '渡水': 'Traverser l\'eau',
  '归岫': 'Retour au foyer',

  // Formules générales
  '诸事不宜': 'Rien n\'est favorable',
  '馀事勿取': 'Rien d\'autre à entreprendre',
  '无': 'Aucune',
};

/** Traduit une activité ; renvoie le terme chinois si aucune traduction n'existe. */
export const traduireActivite = (terme) => ACTIVITES[terme] ?? terme;

// ---------------------------------------------------------------------------
// Vocabulaire BaZi
// ---------------------------------------------------------------------------

export const NOMS_PILIERS = {
  year: 'Année', month: 'Mois', day: 'Jour', hour: 'Heure',
  annual: 'Jour choisi', dayun: 'Da Yun',
};

export const ELEMENTS = { wood: 'Bois', fire: 'Feu', earth: 'Terre', metal: 'Métal', water: 'Eau' };
export const ELEMENTS_ZH = { wood: '木', fire: '火', earth: '土', metal: '金', water: '水' };

// Dix Dieux (十神) : nom court affiché + nom complet en info-bulle
export const DIX_DIEUX = {
  '日主': { court: 'Maître du jour', long: 'Maître du jour (Ri Zhu) — vous-même' },
  '比肩': { court: 'Compagnon', long: 'Bi Jian — Épaule amie (même élément, même polarité)' },
  '劫财': { court: 'Rival', long: 'Jie Cai — Voleur de richesse (même élément, polarité opposée)' },
  '食神': { court: 'Expression', long: 'Shi Shen — Dieu de la nourriture (ce que vous produisez)' },
  '伤官': { court: 'Rebelle', long: 'Shang Guan — Officier blessé (expression non conventionnelle)' },
  '偏财': { court: 'Richesse ind.', long: 'Pian Cai — Richesse indirecte (ce que vous contrôlez)' },
  '正财': { court: 'Richesse dir.', long: 'Zheng Cai — Richesse directe (ce que vous contrôlez)' },
  '七杀': { court: 'Sept Tueurs', long: 'Qi Sha — Sept Tueurs (pression, autorité qui vous contrôle)' },
  '正官': { court: 'Autorité', long: 'Zheng Guan — Officier direct (règles, autorité qui vous contrôle)' },
  '偏印': { court: 'Sceau ind.', long: 'Pian Yin — Ressource indirecte (ce qui vous nourrit)' },
  '正印': { court: 'Sceau dir.', long: 'Zheng Yin — Ressource directe (ce qui vous nourrit)' },
};
export const traduireDieu = (zh) => DIX_DIEUX[zh]?.court ?? zh;
export const infoDieu = (zh) => DIX_DIEUX[zh]?.long ?? zh;

// 12 stades de croissance (十二长生)
export const STADES = {
  '长生': 'Naissance', '沐浴': 'Bain', '冠带': 'Habillage', '临官': 'Prise de fonction',
  '帝旺': 'Apogée', '衰': 'Déclin', '病': 'Maladie', '死': 'Mort',
  '墓': 'Tombe', '绝': 'Extinction', '胎': 'Conception', '养': 'Gestation',
};

export const ANIMAUX = {
  '鼠': 'Rat', '牛': 'Buffle', '虎': 'Tigre', '兔': 'Lièvre', '龙': 'Dragon', '蛇': 'Serpent',
  '马': 'Cheval', '羊': 'Chèvre', '猴': 'Singe', '鸡': 'Coq', '狗': 'Chien', '猪': 'Cochon',
};

// Types d'interaction renvoyés par detectInteractions() / chart.interactions
export const INTERACTIONS = {
  CLASH:            { nom: 'Chong 冲 — Clash',              nature: 'conflit' },
  PUNISHMENT:       { nom: 'Xing 刑 — Punition',            nature: 'conflit' },
  HARM:             { nom: 'Hai 害 — Nuisance',             nature: 'conflit' },
  DESTRUCTION:      { nom: 'Po 破 — Destruction',           nature: 'conflit' },
  COMBINATION_2:    { nom: 'Liu He 六合 — Combinaison',     nature: 'harmonie' },
  COMBINATION_HALF: { nom: 'Ban He 半合 — Demi-trine',      nature: 'harmonie' },
  TRINE:            { nom: 'San He 三合 — Trine',           nature: 'harmonie' },
  DIRECTIONAL:      { nom: 'San Hui 三会 — Directionnelle', nature: 'harmonie' },
};
