export type KanjiEntry = {
  character: string;
  meanings: string[];
  on: string[];
  kun: string[];
  /*strokes: number;
  radical: string;*/
  components: {symbol: string; label: string}[];
  readingMeanings?: Record<string, string>;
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
  

  山: {
    character: '山',
    meanings: ['гора'],
    on: ['サン'],
    kun: ['やま'],
    components: [],
  },

  獣: {
    character: '獣',
    meanings: ['зверь', 'животное'],
    on: ['ジュウ'],
    kun: ['けもの', 'けだもの'],
    components: [
      {symbol: '⺍', label: 'верхний элемент из трёх черт'},
      {symbol: '田', label: 'рисовое поле'},
      {symbol: '口', label: 'рот'},
      {symbol: '犬', label: 'собака'},
    ],
  },
} satisfies Record<string, KanjiEntry>;

export type KanjiId = keyof typeof entries;

export const kanjiPath = '/memory/japanese/kanji';