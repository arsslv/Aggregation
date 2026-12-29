export type KanjiEntry = {
  character: string;
  meanings: string[];
  on: string[];
  kun: string[];
  /*strokes: number;
  radical: string;*/
  components: {symbol: string; label: string}[];
  readingMeanings?: Record<string, string>;
  note?: string;
};

export const entries = {
  礼: {
    character: '礼',
    meanings: ['этикет', 'вежливость', 'поклон', 'благодарность'],
    on: ['レイ'],
    kun: [],
    /*strokes: 5,
    radical: '示（礻） — знак, указание',*/
    components: [
      {symbol: '礻', label: 'дух'},
      {symbol: '乚', label: 'зонтик'},
    ],
  },

  灯: {
    character: '灯',
    meanings: ['свет, лампа, фонарь'],
    on: ['トウ'],
    kun: ['ひ', 'あかり'],
    components: [
      {symbol: '火', label: 'огонь'},
      {symbol: '丁', label: 'дорога'},
    ],
  },

  明: {
    character: '明',
    meanings: ['яркий', 'светлый'],
    on: ['メイ'],
    kun: ['あかるい'],
    components: [
      {symbol: '日', label: 'солнце'},
      {symbol: '月', label: 'луна'},
    ],
  },

    町: {
    character: '町',
    meanings: ['город', 'посёлок', 'квартал'],
    on: ['チョウ'],
    kun: ['まち'],
    components: [
      {symbol: '田', label: 'рисовое поле'},
      {symbol: '丁', label: 'дорога'},
    ],
  },

  電: {
    character: '電',
    meanings: ['электричество'],
    on: ['デン'],
    kun: [],
    components: [
      {symbol: '雨', label: 'дождь'},
      {symbol: '田', label: 'рисовое поле'},
      {symbol: '乚', label: 'зонтик'},
    ],
  },

  雷: {
    character: '雷',
    meanings: ['гроза', 'гром'],
    on: ['ライ'],
    kun: ['かみなり'],
    components: [
      {symbol: '雨', label: 'дождь'},
      {symbol: '田', label: 'рисовое поле'},
    ],
  },

 和: {
    character: '和',
    meanings: ['гармония', 'мир', 'японский стиль'],
    on: ['ワ'],
    kun: ['なごむ', 'やわらぐ', 'なごやか'],
    readingMeanings: {
      'なごむ': 'успокаиваться, смягчаться',
      'やわらぐ': 'успокаиваться, смягчаться',
      'なごやか': 'мирный, спокойный, мягкий',
    },
    components: [
      {symbol: '禾', label: 'зерно'},
      {symbol: '口', label: 'рот'},
    ],
  },

  時: {
    character: '時',
    meanings: ['время', 'час', 'момент'],
    on: ['ジ'],
    kun: ['とき'],
    components: [
      {symbol: '日', label: 'солнце'},
      {symbol: '寺', label: 'храм'},
    ],
  },

  盲: {
    character: '盲',
    meanings: ['слепой', 'темнота'],
    on: ['モウ'],
    kun: ['めくら'],
    components: [
      {symbol: '目', label: 'глаз'},
      {symbol: '亡', label: 'смерть'},
    ],
  },

  娠: {
    character: '娠',
    meanings: ['беременеть', 'вынашивать'],
    on: ['シン'],
    kun: ['はらむ'],
    components: [
      {symbol: '女', label: 'женщина'},
      {symbol: '辰', label: 'оползень'},
    ],
  },

 燥: {
    character: '燥',
    meanings: ['сохнуть, высыхать', 'резвиться, шуметь'],
    on: ['ソウ'],
    kun: ['はしゃぐ', 'かわく'],
    readingMeanings: {
      'はしゃぐ': 'резвиться, оживляться',
      'かわく': 'сохнуть, высыхать',
    },
    components: [
      {symbol: '火', label: 'огонь'},
      {symbol: '喿', label: 'сироп'},
    ],
  },
  
  弊: {
    character: '弊',
    meanings: ['зло', 'порок'],
    on: ['ヘイ'],
    kun: [],
    components: [
      {symbol: '敝', label: 'пингвин'},
      {symbol: '廾', label: 'двадцать'},
    ],
  },

  男: {
    character: '男',
    meanings: ['мужчина'],
    on: ['ダン', 'ナン'],
    kun: ['おとこ'],
    components: [
      {symbol: '田', label: 'рисовое поле'},
      {symbol: '力', label: 'сила'},
    ],
  },

 荒: {
    character: '荒',
    meanings: ['грубый, резкий', 'дикий', 'буйный', 'пустошь'],
    on: ['コウ'],
    kun: ['あらい', 'あれる'],
    readingMeanings: {
      'あらい': 'грубый, резкий, бурный',
      'あれる': 'приходить в упадок, запускаться',
    },
    components: [
      {symbol: '艹', label: 'цветы'},
      {symbol: '亡', label: 'смерть'},
      {symbol: '川', label: 'река'},
    ],
  },

  休: {
    character: '休',
    meanings: ['отдых, перерыв'],
    on: ['キュウ'],
    kun: ['やす'],
    components: [
      {symbol: 'ｲ', label: 'лидер'},
      {symbol: '木', label: 'дерево'},
    ],
  },

  森: {
    character: '森',
    meanings: ['лес'],
    on: ['シン'],
    kun: ['もり'],
    components: [
      {symbol: '木', label: 'дерево'},
      {symbol: '木', label: 'дерево'},
      {symbol: '木', label: 'дерево'},
    ],
  },

  林: {
    character: '林',
    meanings: ['лес, роща'],
    on: ['リン'],
    kun: ['はやし'],
    components: [
      {symbol: '木', label: 'дерево'},
      {symbol: '木', label: 'дерево'},
    ],
  },

 出: {
    character: '出',
    meanings: ['выход'],
    on: ['シュツ', 'スイ'],
    kun: ['でる', 'だす'],
    readingMeanings: {
      'でる': 'выходить',
      'だす': 'выносить, доставать',
    },
    components: [
      {symbol: '山 ', label: 'гора'},
      {symbol: '山 ', label: 'гора'},
    ],
  },

  外: {
    character: '外',
    meanings: ['снаружи'],
    on: ['ガイ'],
    kun: ['そと', 'ほか'],
    components: [
      {symbol: '夕', label: 'вечер'},
      {symbol: 'ト', label: 'палец на ноге'},
    ],
  },

  国: {
    character: '国',
    meanings: ['родина', 'земля', 'страна'],
    on: ['コク'],
    kun: ['くに'],
    components: [
      {symbol: '口', label: 'рот'},
      {symbol: '王', label: 'король'},
      {symbol: '丶', label: 'капля'},
    ],
  },

  人: {
    character: '人',
    meanings: ['человек'],
    on: ['ニン', 'ジン'],
    kun: ['ひと'],
    components: [],
  },

  方: {
    character: '方',
    meanings: ['направление', 'сторона'],
    on: ['ホウ'],
    kun: ['かた'],
    components: [],
  },

  影: {
    character: '影',
    meanings: ['тень'],
    on: ['エイ'],
    kun: ['かげ'],
    components: [
      {symbol: '日', label: 'солнце'},
      {symbol: '京', label: 'столица'},
      {symbol: '彡', label: 'волосы'},
    ],
  },

  火: {
    character: '火',
    meanings: ['огонь'],
    on: ['カ'],
    kun: ['ひ', 'ほ'],
    components: [],
  },

  風: {
    character: '風',
    meanings: ['ветер'],
    on: ['フウ'],
    kun: ['かぜ'],
    components: [
      {symbol: '几', label: 'стол'},
      {symbol: '虫', label: 'насекомое'},
      {symbol: '丿', label: 'скользить'},
    ],
  },

  水: {
    character: '水',
    meanings: ['вода'],
    on: ['スイ'],
    kun: ['みず'],
    components: [],
  },

  土: {
    character: '土',
    meanings: ['земля, почва'],
    on: ['ド', 'ト'],
    kun: ['つち'],
    components: [],
  },

  鳥: {
    character: '鳥',
    meanings: ['птица'],
    on: ['チョウ'],
    kun: ['とり'],
    components: [],
  },

  千: {
    character: '千',
    meanings: ['тысяча'],
    on: ['セン'],
    kun: ['ち'],
    components: [],
  },

  兄: {
    character: '兄',
    meanings: ['старший брат'],
    on: ['ケイ', 'キョウ'],
    kun: ['あに'],
    components: [
      {symbol: '口', label: 'рот'},
      {symbol: '儿', label: 'ноги'},
    ],
  },

  球: {
    character: '球',
    meanings: ['мяч', 'сфера', 'шар'],
    on: ['キュウ'],
    kun: ['たま'],
    components: [
      {symbol: '王', label: 'король'},
      {symbol: '亠', label: 'крышка'},
      {symbol: '水', label: 'вода'},
    ],
  },

  旋: {
    character: '旋',
    meanings: ['вращаться', 'кружиться'],
    on: ['セン'],
    kun: ['めぐる'],
    components: [
      {symbol: '方', label: 'направление'},
      {symbol: '𠂉', label: 'пистолет'},
      {symbol: '疋', label: 'вешалка'},
    ],
  },

  螺: {
    character: '螺',
    meanings: ['раковина', 'спираль'],
    on: ['ラ'],
    kun: ['にし', 'にな'],
    components: [
      {symbol: '虫', label: 'насекомое'},
      {symbol: '田', label: 'рисовое поле'},
      {symbol: '糸', label: 'нить'},
    ],
  },

  丸: {
    character: '丸',
    meanings: ['круг'],
    on: ['ガン'],
    kun: ['まる'],
    components: [
      {symbol: '九', label: 'девять'},
      {symbol: '丶', label: 'капля'},
    ],
  },

  眼: {
    character: '眼',
    meanings: ['глазное яблоко', 'взгляд', 'проницательность'],
    on: ['ガン', 'ゲン'],
    kun: ['まなこ', 'め'],
    components: [
      {symbol: '目', label: 'глаз'},
      {symbol: '艮', label: 'корень'},
    ],
  },

  輪: {
    character: '輪',
    meanings: ['колесо', 'круг', 'кольцо'],
    on: ['リン'],
    kun: ['わ'],
    components: [
      {symbol: '車', label: 'машина'},
      {symbol: '𠆢', label: 'шляпа'},
      {symbol: '冊', label: 'книжная полка'},
    ],
  },

  読: {
    character: '読',
    meanings: ['читать'],
    on: ['ドク', 'トク', 'トウ'],
    kun: ['よむ'],
    components: [
      {symbol: '言', label: 'сказать'},
      {symbol: '売', label: 'продать'},
    ],
  },

  尾: {
    character: '尾',
    meanings: ['хвост', 'конец', 'задняя часть'],
    on: ['ビ'],
    kun: ['お'],
    components: [
      {symbol: '尸', label: 'флаг'},
      {symbol: '毛', label: 'мех, шерсть'},
    ],
  },

  獣: {
    character: '獣',
    meanings: ['зверь', 'животное'],
    on: ['ジュウ'],
    kun: ['けもの', 'けだもの', 'しし'],
    components: [
      {symbol: '𭕄', label: 'трава'},
      {symbol: '田', label: 'рисовое поле'},
      {symbol: '口', label: 'рот'},
      {symbol: '犬', label: 'собака'},
    ],
  },

  写: {
    character: '写',
    meanings: ['копировать', 'переписывать', 'фотографировать'],
    on: ['シャ'],
    kun: ['うつす'],
    components: [
      {symbol: '冖', label: 'лоб'},
      {symbol: '丂', label: 'нищий'},
      {symbol: '一', label: 'земля, нижний уровень'},
    ],
  },

  川: {
    character: '川',
    meanings: ['река'],
    on: ['セン'],
    kun: ['かわ', 'がわ'],
    components: [],
  },

  入: {
    character: '入',
    meanings: ['входить', 'вставлять', 'вход'],
    on: ['ニュウ'],
    kun: ['はいる', 'いれる', 'いる'],
    components: [],
  },

  大: {
    character: '大',
    meanings: ['большой', 'великий'],
    on: ['ダイ', 'タイ'],
    kun: ['おお'],
    components: [],
  },

  七: {
    character: '七',
    meanings: ['семь'],
    on: ['シチ'],
    kun: ['なな', 'ななつ', 'なの'],
    components: [],
  },

  十: {
    character: '十',
    meanings: ['десять'],
    on: ['ジュウ', 'ジッ'],
    kun: ['とお'],
    components: [],
    note: 'В ジッ маленький ッ — это сокуон (促音).\n\nНе читается как отдельный "tsu", а обозначает резкую паузу / толчок в горле в конце слова.'
  },

  月: {
    character: '月',
    meanings: ['луна'],
    on: ['ゲツ', 'ガツ'],
    kun: ['つき'],
    components: [],
  },

  山: {
    character: '山',
    meanings: ['гора'],
    on: ['サン'],
    kun: ['やま'],
    components: [],
  },

  白: {
    character: '白',
    meanings: ['белый'],
    on: ['ハク', 'ビャク'],
    kun: ['しろ', 'しろい'],
    components: [],
  },

  上: {
    character: '上',
    meanings: ['верх', 'над', 'подниматься'],
    on: ['ジョウ', 'ショウ'],
    kun: ['うえ', 'うわ', 'かみ', 'あがる', 'あげる', 'のぼる'],
    readingMeanings: {
      'うえ': 'верх, над',
      'うわ': 'верхняя одежда',
      'かみ': 'верхняя часть',
      'あがる': 'подниматься',
      'あげる': 'поднимать',
      'のぼる': 'взбираться, подниматься',
    },
    components: [
      {symbol: 'ト', label: 'палец на ноге'},
      {symbol: '一', label: 'земля, нижний уровень'},
    ],
  },

  力: {
    character: '力',
    meanings: ['сила', 'мощь', 'способность'],
    on: ['リョク', 'リキ'],
    kun: ['ちから'],
    components: [],
    note: '力 похож на знак катаканы カ (слог «ka»).',
  },

  工: {
    character: '工',
    meanings: ['работа', 'ремесло', 'производство', 'строительство'],
    on: ['コウ', 'ク'],
    kun: [],
    components: [],
  },

  八: {
    character: '八',
    meanings: ['восемь'],
    on: ['ハチ'],
    kun: ['や', 'やっつ', 'よう'],
    components: [],
    note: 'В やっつ маленький っ — это сокуон (促音).\n\nНе читается как отдельный "tsu", а обозначает паузу/удвоение следующего согласного.'
  },

  二: {
    character: '二',
    meanings: ['два'],
    on: ['ニ'],
    kun: ['ふた', 'ふたつ'],
    components: [],
  },

  天: {
    character: '天',
    meanings: ['небо', 'небеса', 'природа'],
    on: ['テン'],
    kun: ['あめ', 'あま'],
    components: [],
  },

  照: {
    character: '照',
    meanings: ['светить', 'освещать'],
    on: ['ショウ'],
    kun: ['てる', 'てらす'],
    readingMeanings: {
      'てる': 'светить, сиять',
      'てらす': 'освещать',
    },
    components: [
      {symbol: '日', label: 'солнце'},
      {symbol: '召', label: 'Джокер'},
      {symbol: '灬', label: 'кипеть'},
    ],
  },

  女: {
    character: '女',
    meanings: ['женщина', 'женский'],
    on: ['ジョ', 'ニョ', 'ニョウ'],
    kun: ['おんな'],
    components: [],
  },

  刀: {
    character: '刀',
    meanings: ['меч', 'нож', 'клинок'],
    on: ['トウ'],
    kun: ['かたな'],
    components: [],
  },

  神: {
    character: '神',
    meanings: ['бог', 'божество', 'дух'],
    on: ['シン', 'ジン'],
    kun: ['かみ'],
    components: [
      {symbol: 'ネ', label: 'дух'},
      {symbol: '申', label: 'скромный'},
    ],
  },

  下: {
    character: '下',
    meanings: ['низ', 'под', 'спускаться'],
    on: ['カ'],
    kun: ['した', 'しも', 'もと', 'おりる', 'おろす', 'さげる', 'さがる', 'くだる'],
    readingMeanings: {
      'した': 'низ, под',
      'しも': 'нижняя часть',
      'もと': 'под, у основания',
      'おりる': 'спускаться',
      'おろす': 'спускаться',
      'さげる': 'опускать, опускаться, падать',
      'さがる': 'опускать, опускаться, падать',
      'くだる': 'спускаться, опускать',
    },
    components: [
      {symbol: '一', label: 'земля, нижний уровень'},
      {symbol: 'ト', label: 'палец на ноге'},
    ],
  },

  口: {
    character: '口',
    meanings: ['рот', 'отверстие'],
    on: ['コウ', 'ク'],
    kun: ['くち'],
    components: [],
  },  

  一: {
    character: '一',
    meanings: ['один'],
    on: ['イチ', 'イツ'],
    kun: ['ひと'],
    components: [],
  },  

  三: {
    character: '三',
    meanings: ['три'],
    on: ['サン'],
    kun: ['みっつ'],
    components: [
      {symbol: '二', label: 'два'},
      {symbol: '一', label: 'земля, нижний уровень'},
    ],
  },  

  又: {
    character: '又',
    meanings: ['снова', 'опять', 'также'],
    on: ['ユウ'],
    kun: ['また'],
    components: [],
  },  

  文: {
    character: '文',
    meanings: ['текст', 'письменность'],
    on: ['ブン', 'モン'],
    kun: ['ふみ'],
    components: [],
  },  

  中: {
    character: '中',
    meanings: ['внутри', 'в середине', 'в процессе'],
    on: ['チュウ', 'ジュウ'],
    kun: ['なか'],
    components: [],
  },  

  日: {
    character: '日',
    meanings: ['день', 'солнце'],
    on: ['ニチ', 'ジツ'],
    kun: ['ひ', 'か'],
    components: [],
  },  

  田: {
    character: '田',
    meanings: ['рисовое поле'],
    on: ['デン'],
    kun: ['た'],
    components: [],
  },  

  五: {
    character: '五',
    meanings: ['пять'],
    on: ['ゴ'],
    kun: ['いつ', 'いつつ'],
    components: [],
  },

  立: {
    character: '立',
    meanings: ['стоять', 'вставать', 'устанавливать'],
    on: ['リツ'],
    kun: ['たつ', 'たてる'],
    components: [],
    readingMeanings: {
      'たつ': 'вставать, стоять',
      'たてる': 'ставить, возводить',
    },
  },

  玉: {
    character: '玉',
    meanings: ['драгоценный камень', 'нефрит/яшма', 'шар'],
    on: ['ギョク'],
    kun: ['たま'],
    components: [
      {symbol: '王', label: 'король'},
      {symbol: '丶', label: 'капля'},
    ],
  },  

  才: {
    character: '才',
    meanings: ['талант', 'способность'],
    on: ['サイ'],
    kun: ['ざえ', 'かど'],
    components: [
      {symbol: '十', label: 'крест'},
      {symbol: '丿', label: 'скользить'},
    ],
    readingMeanings: {
      'ざえ': 'способность, умение, мастерство',
      'かど': 'талант, одарённость',
    },
    note: '才 похож на знак катаканы オ (гласная «о»).\n\n十 («десять») указан как радикал (для удобства запоминания), как отдельный кандзи он переводится «десять».',
  },  
  
  音: {
    character: '音',
    meanings: ['звук'],
    on: ['オン'],
    kun: ['おと', 'ね'],
    components: [
      {symbol: '立', label: 'стоять'},
      {symbol: '日', label: 'солнце'},
    ],
  },  

  促: {
    character: '促',
    meanings: ['побуждать', 'стимулировать', 'торопить', 'ускорять'],
    on: ['ソク'],
    kun: ['うながす'],
    components: [
      {symbol: 'ｲ', label: 'лидер'},
      {symbol: '足', label: 'стопа'},
    ],
  },  

  了: {
    character: '了',
    meanings: ['завершить', 'закончить'],
    on: ['リョウ'],
    kun: [],
    components: [
      {symbol: '亅', label: 'колючка'},
      {symbol: '亅', label: 'колючка'},
    ],
  },  

  石: {
    character: '石',
    meanings: ['камень'],
    on: ['セキ', 'シャク', 'コク'],
    kun: ['いし'],
    components: [],
  },  

  丁: {
    character: '丁',
    meanings: ['улица'],
    on: ['チョウ', 'テイ'],
    kun: ['ひのと'],
    components: [],
  },  

  夕: {
    character: '夕',
    meanings: ['вечер', 'сумерки'],
    on: ['セキ'],
    kun: ['ゆう'],
    components: [],
  },  

  目: {
    character: '目',
    meanings: ['глаз', 'взгляд'],
    on: ['モク'],
    kun: ['め'],
    components: [],
  },  

  木: {
    character: '木',
    meanings: ['дерево'],
    on: ['モク', 'ボク'],
    kun: ['き', 'こ'],
    components: [],
  },  

  円: {
    character: '円',
    meanings: ['круг', 'иена'],
    on: ['エン'],
    kun: ['まる'],
    components: [
      {symbol: '冂', label: 'голова'},
      {symbol: '亠', label: 'крышка'},
    ],
    readingMeanings: {
      'エン': 'иена',
      'まる': 'круг',
    },
    note: 'В значении «круглый» в повседневном письме всё же чаще используют иероглиф 丸.',
  },  

  四: {
    character: '四',
    meanings: ['четыре'],
    on: ['シ'],
    kun: ['よん', 'よ'],
    components: [
      {symbol: '口', label: 'рот'},
      {symbol: '儿', label: 'ноги'},
    ],
  },  

  六: {
    character: '六',
    meanings: ['шесть'],
    on: ['ロク'],
    kun: ['むっつ', 'むい'],
    components: [
      {symbol: '亠', label: 'крышка'},
      {symbol: 'ハ', label: 'плавники'},
    ],
  },  

  犬: {
    character: '犬',
    meanings: ['собака'],
    on: ['ケン'],
    kun: ['いぬ'],
    components: [],
  },  

  子: {
    character: '子',
    meanings: ['ребёнок', 'потомство'],
    on: ['シ', 'ス'],
    kun: ['こ'],
    components: [],
  }, 

  手: {
    character: '手',
    meanings: ['рука'],
    on: ['シュ'],
    kun: ['て'],
    components: [],
  }, 

  左: {
    character: '左',
    meanings: ['левый'],
    on: ['サ'],
    kun: ['ひだり'],
    components: [
      {symbol: 'ナ', label: 'нарвал'},
      {symbol: '工', label: 'строительство'},
    ],
  },  

  正: {
    character: '正',
    meanings: ['правильный', 'верный'],
    on: ['セイ', 'ショウ'],
    kun: ['ただしい'],
    components: [
      {symbol: '一', label: 'земля, нижний уровень'},
      {symbol: '止', label: 'STOP'},
    ],
  },  

  止: {
    character: '止',
    meanings: ['останавливать', 'прекращать'],
    on: ['シ'],
    kun: ['とまる', 'とめる'],
    components: [],
  }, 

  王: {
    character: '王',
    meanings: ['царь', 'король'],
    on: ['オウ'],
    kun: [],
    components: [],
  }, 

  小: {
    character: '小',
    meanings: ['маленький', 'небольшой'],
    on: ['ショウ'],
    kun: ['ちいさい'],
    components: [],
  }, 

  右: {
    character: '右',
    meanings: ['правый', 'направо'],
    on: ['ウ', 'ユウ'],
    kun: ['みぎ'],
    components: [
      {symbol: 'ナ', label: 'нарвал'},
      {symbol: '口', label: 'рот'},
    ],
  },  

  本: {
    character: '本',
    meanings: ['книга', 'источник', 'начало'],
    on: ['ホン'],
    kun: ['もと'],
    components: [],
  },  

  万: {
    character: '万',
    meanings: ['десять тысяч'],
    on: ['マン', 'バン'],
    kun: ['よろず'],
    components: [],
  },  

  用: {
    character: '用',
    meanings: ['дело', 'занятие', 'задание'],
    on: ['よう'],
    kun: ['もちいる'],
    components: [],
  },  

  久: {
    character: '久',
    meanings: ['долгий', 'длительный', 'давний'],
    on: ['キュウ', 'ク'],
    kun: ['ひさしい'],
    components: [
      {symbol: '勹', label: 'тюрьма'},
      {symbol: '丿', label: 'скользить'},
    ],
  },  

  元: {
    character: '元',
    meanings: ['начало', 'источник', 'основа'],
    on: ['ゲン', 'ガン'],
    kun: ['もと'],
    components: [],
  },  

  午: {
    character: '午',
    meanings: ['полдень'],
    on: ['ゴ'],
    kun: ['うま'],
    components: [
      {symbol: '干', label: 'сухой'},
      {symbol: '丿', label: 'скользить'},
    ],
  },  

  太: {
    character: '太',
    meanings: ['толстый'],
    on: ['タイ'],
    kun: ['ふとい', 'ふとる'],
    components: [
      {symbol: '大', label: 'большой'},
      {symbol: '丶', label: 'капля'},
    ],
  },  

  毛: {
    character: '毛',
    meanings: ['мех', 'шерсть'],
    on: ['モウ'],
    kun: ['け'],
    components: [],
  },  

  公: {
    character: '公',
    meanings: ['общественный', 'государственный', 'публичный'],
    on: ['コウ'],
    kun: ['おおやけ'],
    components: [
      {symbol: 'ハ', label: 'плавники'},
      {symbol: 'ム', label: 'частный'},
    ],
  },  

  引: {
    character: '引',
    meanings: ['тянуть', 'вести'],
    on: ['イン'],
    kun: ['ひく', 'ひける'],
    components: [
      {symbol: '弓', label: 'лук'},
      {symbol: '｜', label: 'палка'},
    ],
  },  

  生: {
    character: '生',
    meanings: ['жизнь', 'рождение'],
    on: ['セイ', 'ショウ'],
    kun: ['いきる', 'うまれる', 'はえる'],
    components: [],
    readingMeanings: {
      'いきる': 'жить',
      'うまれる': 'рождаться',
      'はえる': 'расти, прорастать',
    },
  },

  戸: {
    character: '戸',
    meanings: ['дверь'],
    on: ['コ'],
    kun: ['と'],
    components: [],
  },  

  切: {
    character: '切',
    meanings: ['резать', 'нарезать'],
    on: ['セツ'],
    kun: ['きる'],
    components: [
      {symbol: '七', label: 'семь'},
      {symbol: '刀', label: 'мечь'},
    ],
  },  

  少: {
    character: '少',
    meanings: ['мало', 'немного', 'скудный'],
    on: ['ショウ'],
    kun: ['すくない', 'すこし'],
    components: [
      {symbol: '小', label: 'маленький'},
      {symbol: '丿', label: 'скользить'},
    ],
    readingMeanings: {
      'すくない': 'малочисленный, редкий',
      'すこし': 'немного, чуть-чуть',
    },
  },

  市: {
    character: '市',
    meanings: ['город', 'рынок'],
    on: ['シ'],
    kun: ['いち'],
    components: [
      {symbol: '亠', label: 'крышка'},
      {symbol: '巾', label: 'полотенце'},
    ],
  },  

  牛: {
    character: '牛',
    meanings: ['корова', 'бык'],
    on: ['ギュウ'],
    kun: ['うし'],
    components: [],
  },  

  分: {
    character: '分',
    meanings: ['часть', 'доля', 'минута', 'делить', 'понимать'],
    on: ['ブン', 'フン', 'ブ'],
    kun: ['わける', 'わかれる', 'わかる'],
    components: [
      {symbol: 'ハ', label: 'плавники'},
      {symbol: '刀', label: 'меч'},
    ],
    readingMeanings: {
      'ブン': 'часть, доля, состояние',
      'フン': 'минуты',
      'ブ': 'доли, проценты',
      'わける': 'делить',
      'わかれる': 'разделяться',
      'わかる': 'понимать',
    },
  },

  母: {
    character: '母',
    meanings: ['мать'],
    on: ['ボ'],
    kun: ['はは'],
    components: [
      {symbol: '日', label: 'солнце'},
      {symbol: '丶', label: 'капля'},
      {symbol: '丶', label: 'капля'},
    ],
  },  

  矢: {
    character: '矢',
    meanings: ['стрела', 'дротик'],
    on: ['シ'],
    kun: ['や'],
    components: [],
  }, 


  北: {
    character: '北',
    meanings: ['север'],
    on: ['ホク'],
    kun: ['きた'],
    components: [
      {symbol: '扌', label: 'пальцы'},
      {symbol: '匕', label: 'ложка'},
    ],
  },  

  冬: {
    character: '冬',
    meanings: ['зима'],
    on: ['トウ'],
    kun: ['ふゆ'],
    components: [
      {symbol: '夂', label: 'зима'},
      {symbol: '二', label: 'два'},
    ],
  },  

  広: {
    character: '広',
    meanings: ['широкий', 'просторный'],
    on: ['コウ'],
    kun: ['ひろい'],
    components: [
      {symbol: '广', label: 'навес'},
      {symbol: 'ム', label: 'частный'},
    ],
  },  

  友: {
    character: '友',
    meanings: ['друг'],
    on: ['ユウ'],
    kun: ['とも'],
    components: [
      {symbol: 'ナ', label: 'нарвал'},
      {symbol: '又', label: 'табурет'},
    ],
  },  

  今: {
    character: '今',
    meanings: ['сейчас'],
    on: ['コン'],
    kun: ['いま'],
    components: [],
  }, 

  内: {
    character: '内',
    meanings: ['внутри', 'внутренний'],
    on: ['ナイ', 'ダイ'],
    kun: ['うち'],
    components: [
      {symbol: '冂', label: 'голова'},
      {symbol: '人', label: 'человек'},
    ],
  },  

  半: {
    character: '半',
    meanings: ['половина', 'полу-'],
    on: ['ハン'],
    kun: ['なかば'],
    components: [
      {symbol: '⺌', label: 'трицератопс'},
      {symbol: '干', label: 'сухой'},
    ],
  },  

  古: {
    character: '古',
    meanings: ['старый', 'древний'],
    on: ['コ'],
    kun: ['ふる'],
    components: [],
  }, 

  台: {
    character: '台',
    meanings: ['пьедестал', 'подставка', 'платформа', 'основание', 'площадка'],
    on: ['ダイ', 'タイ'],
    kun: [],
    components: [
      {symbol: 'ム', label: 'частный'},
      {symbol: '口', label: 'рот'},
    ],
  },  

  心: {
    character: '心',
    meanings: ['сердце', 'разум', 'дух'],
    on: ['シン'],
    kun: ['こころ'],
    components: [],
  }, 

  父: {
    character: '父',
    meanings: ['отец'],
    on: ['フ'],
    kun: ['ちち'],
    components: [],
  }, 


  先: {
    character: '先',
    meanings: ['предыдущий', 'прошлый'],
    on: ['セン'],
    kun: ['さき'],
    components: [
      {symbol: '丿', label: 'скользить'},
      {symbol: '土', label: 'земля, почва'},
      {symbol: '儿', label: 'ноги'},
    ],
  },  

  代: {
    character: '代',
    meanings: ['эпоха', 'поколение', 'замена', 'плата', 'компенсация'],
    on: ['タイ', 'ダイ'],
    kun: ['かわる', 'かえる', 'よ', 'しろ'],
    components: [
      {symbol: 'ｲ', label: 'лидер'},
      {symbol: '弋', label: 'церемония'},
    ],
    readingMeanings: {
      'かわる': 'заменять, меняться',
      'かえる': 'заменять, меняться',
      'よ': 'поколение, век, эпоха',
      'しろ': 'плата, компенсация',
    },
  },


  皮: {
    character: '皮',
    meanings: ['кожа', 'шкура', 'кожура'],
    on: ['ヒ'],
    kun: ['かわ', 'けがわ'],
    components: [
      {symbol: '丿', label: 'скользить'},
      {symbol: '支', label: 'ветка'},
    ],
  },  

  平: {
    character: '平',
    meanings: ['ровный', 'плоский', 'спокойный', 'мир'],
    on: ['ヘイ', 'ビョウ'],
    kun: ['たいら', 'ひら'],
    components: [
      {symbol: '干', label: 'сухой'},
      {symbol: '丷', label: 'рога'},
    ],
  },  

  皿: {
    character: '皿',
    meanings: ['тарелка', 'блюдо'],
    on: ['ベイ'],
    kun: ['さら'],
    components: [],
  }, 

  虫: {
    character: '虫',
    meanings: ['насекомое', 'жук', 'червь'],
    on: ['チュウ'],
    kun: ['むし'],
    components: [],
  }, 

  央: {
    character: '央',
    meanings: ['центр', 'середина'],
    on: ['オウ'],
    kun: [],
    components: [
      {symbol: '大', label: 'большой'},
      {symbol: '冂', label: 'голова'},
    ],
  },  

  氷: {
    character: '氷',
    meanings: ['лёд'],
    on: ['ヒョウ'],
    kun: ['こおり', 'こおる'],
    components: [
      {symbol: '丶', label: 'капля'},
      {symbol: '水', label: 'вода'},
    ],
  },  

  村: {
    character: '村',
    meanings: ['деревня', 'село'],
    on: ['ソン'],
    kun: ['むら'],
    components: [
      {symbol: '木', label: 'дерево'},
      {symbol: '寸', label: 'размеры'},
    ],
  },  

  赤: {
    character: '赤',
    meanings: ['красный'],
    on: ['セキ', 'シャク'],
    kun: ['あか'],
    components: [],
  }, 

  暁: {
    character: '暁',
    meanings: ['рассвет', 'заря'],
    on: ['ギョウ'],
    kun: ['あかつき'],
    components: [
      {symbol: '日', label: 'солнце'},
      {symbol: '尭', label: 'лудоман'},
    ],
  },  

  貝: {
    character: '貝',
    meanings: ['моллюск', 'раковина'],
    on: [],
    kun: ['かい'],
    components: [],
  }, 

  申: {
    character: '申',
    meanings: ['говорить скромно'],
    on: ['シン'],
    kun: ['もうす'],
    components: [
      {symbol: '十', label: 'крест'},
      {symbol: '口', label: 'рот'},
    ],
  },  

  字: {
    character: '字',
    meanings: ['символ', 'буква', 'знак'],
    on: ['ジ'],
    kun: ['あざ'],
    components: [
      {symbol: '宀', label: 'крыша'},
      {symbol: '子', label: 'ребёнок'},
    ],
  },  

  竹: {
    character: '竹',
    meanings: ['бамбук'],
    on: ['チク'],
    kun: ['たけ'],
    components: [],
  }, 

  主: {
    character: '主',
    meanings: ['главный', 'основной', 'хозяин'],
    on: ['シュ'],
    kun: ['ぬし', 'おも'],
    components: [],
  }, 

  百: {
    character: '百',
    meanings: ['сто'],
    on: ['ヒャク'],
    kun: ['もも'],
    components: [
      {symbol: '丆', label: 'лист'},
      {symbol: '日', label: 'солнце'},
    ],
  },  

  早: {
    character: '早',
    meanings: ['ранний', 'быстрый'],
    on: ['ソウ', 'サッ'],
    kun: ['はやい'],
    components: [
      {symbol: '日', label: 'солнце'},
      {symbol: '十', label: 'крест'},
    ],
  },  

  去: {
    character: '去',
    meanings: ['уходить', 'прошлое'],
    on: ['キョ', 'コ'],
    kun: ['さる'],
    components: [
      {symbol: '日', label: 'солнце'},
      {symbol: '十', label: 'крест'},
    ],
  },  

  車: {
    character: '車',
    meanings: ['машина'],
    on: ['シャ'],
    kun: ['くるま'],
    components: [],
  }, 

  見: {
    character: '見',
    meanings: ['видеть', 'смотреть'],
    on: ['ケン'],
    kun: ['みる'],
    components: [],
  }, 

  花: {
    character: '花',
    meanings: ['цветок'],
    on: ['カ'],
    kun: ['はな'],
    components: [
      {symbol: '艹', label: 'цветы'},
      {symbol: 'ｲ', label: 'лидер'},
      {symbol: '匕', label: 'ложка'},
    ],
  },  

  打: {
    character: '打',
    meanings: ['бить', 'ударять'],
    on: ['ダ'],
    kun: ['うつ'],
    components: [
      {symbol: '扌', label: 'пальцы'},
      {symbol: '丁', label: 'улица'},
    ],
  },  

  名: {
    character: '名',
    meanings: ['имя', 'репутация', 'слава'],
    on: ['メイ', 'ミョウ'],
    kun: ['な'],
    components: [
      {symbol: '夕', label: 'вечер'},
      {symbol: '口', label: 'рот'},
    ],
  },  

  耳: {
    character: '耳',
    meanings: ['ухо', 'слух'],
    on: ['ジ'],
    kun: ['みみ'],
    components: [],
  }, 

  糸: {
    character: '糸',
    meanings: ['нить', 'пряжа', 'струна', 'волокно'],
    on: ['シ'],
    kun: ['いと'],
    components: [],
  }, 

  号: {
    character: '号',
    meanings: ['номер'],
    on: ['ゴウ'],
    kun: [],
    components: [
      {symbol: '口', label: 'рот'},
      {symbol: '勹', label: 'тюрьма'},
      {symbol: '一', label: 'земля, нижний уровень'},
    ],
  }, 

  不: {
    character: '不',
    meanings: ['отрицание «не-»'],
    on: ['フ', 'ブ'],
    kun: [],
    components: [],
  }, 

  仕: {
    character: '仕',
    meanings: ['служить', 'делать', 'работать'],
    on: ['シ', 'ジ'],
    kun: ['つかえる'],
    components: [
      {symbol: 'ｲ', label: 'лидер'},
      {symbol: '士', label: 'самурай'},
    ],
  }, 

  青: {
    character: '青',
    meanings: ['синий', 'зелёный', 'молодой'],
    on: ['セイ', 'ショウ'],
    kun: ['あおい'],
    components: [],
  }, 

  年: {
    character: '年',
    meanings: ['год', 'возраст'],
    on: ['ネン'],
    kun: ['とし'],
    components: [
      {symbol: '𠂉', label: 'пистолет'},
      {symbol: '牛', label: 'корова, бык'},
    ],
  }, 

  世: {
    character: '世',
    meanings: ['мир', 'общество', 'поколение', 'эпоха'],
    on: ['セイ', 'セ'],
    kun: ['よ'],
    components: [],
  }, 

    足: {
    character: '足',
    meanings: ['cтопа', 'хватать', 'добавлять'],
    on: ['ソク'],
    kun: ['あし', 'たりる', 'たす'],
    components: [],
    readingMeanings: {
      'あし': 'стопа',
      'たりる': 'хватать',
      'たす': 'добавлять',
    },
  },


  他: {
    character: '他',
    meanings: ['другой'],
    on: ['タ'],
    kun: ['ほか'],
    components: [
      {symbol: 'ｲ', label: 'лидер'},
      {symbol: '也', label: 'аллигатор'},
    ],
  }, 

  気: {
    character: '気',
    meanings: ['дух', 'настроение', 'воздух', 'энергия'],
    on: ['キ'],
    kun: [],
    components: [
      {symbol: '气', label: 'энергия'},
      {symbol: 'メ', label: 'клад'},
    ],
  }, 

  交: {
    character: '交',
    meanings: ['пересекаться', 'смешиваться', 'обмениваться', 'общаться'],
    on: ['キ'],
    kun: ['まぜる', 'まじわる', 'かわす'],
    components: [
      {symbol: '亠', label: 'крышка'},
      {symbol: '父', label: 'отец'},
    ],
    readingMeanings: {
      'まぜる': 'смешивать',
      'まじわる': 'пересекаться, сближаться',
      'かわす': 'обмениваться',
    },
  }, 

  多: {
    character: '多',
    meanings: ['много', 'многочисленный'],
    on: ['タ'],
    kun: ['おおい'],
    components: [
      {symbol: '夕', label: 'вечер'},
      {symbol: '夕', label: 'вечер'},
    ],
  }, 

  里: {
    character: '里',
    meanings: ['деревня', 'родной край'],
    on: ['さと'],
    kun: ['リ'],
    components: [],
  }, 

  自: {
    character: '自',
    meanings: ['сам', 'себя', 'лично'],
    on: ['ジ'],
    kun: ['みずから'],
    components: [],
  }, 

  池: {
    character: '池',
    meanings: ['пруд', 'небольшой водоём'],
    on: ['チ'],
    kun: ['いけ'],
    components: [
      {symbol: '氵', label: 'цунами'},
      {symbol: '也', label: 'аллигатор'},
    ],
  }, 

  空: {
    character: '空',
    meanings: ['небо', 'воздух', 'пустота'],
    on: ['クウ'],
    kun: ['そら', 'から', 'あく', 'あける'],
    components: [
      {symbol: '宀', label: 'крыша'},
      {symbol: '儿', label: 'ноги'},
      {symbol: '工', label: 'строительство'},
    ],
    readingMeanings: {
      'あく': 'пустеть, освобождаться',
      'あける': 'освобождать',
    },
  }, 

  当: {
    character: '当',
    meanings: ['попадание', 'подходящий', 'правильный'],
    on: ['トウ'],
    kun: ['あたる', 'あてる'],
    components: [
      {symbol: '⺌', label: 'трицератопс'},
      {symbol: 'ヨ', label: 'россомаха'},
    ],
    readingMeanings: {
      'あたる': 'попадать в цель',
      'あてる': 'попадать, направлять',
    },
  }, 

  肉: {
    character: '肉',
    meanings: ['мясо', 'плоть'],
    on: ['ニク'],
    kun: [],
    components: [],
  }, 

} satisfies Record<string, KanjiEntry>;

export type KanjiId = keyof typeof entries;

export const kanjiPath = '/memory/japanese/kanji';