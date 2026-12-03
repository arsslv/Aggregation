type KanjiEntry = {
  character: string;
  meanings: string[];
  on: string[];
  kun: string[];
  strokes: number;
  radical: string;
  components: {symbol: string; label: string}[];
};

export const entries = {
  礼: {
    character: '礼',
    meanings: ['этикет', 'вежливость', 'поклон', 'благодарность'],
    on: ['レイ', 'ライ'],
    kun: [],
    strokes: 5,
    radical: '示（礻） — знак, указание',
    components: [
      {symbol: '礻', label: 'алтарь · форма ключа 示'},
      {symbol: '乚', label: 'вертикальная черта с крюком'},
    ],
  },
  山: {
    character: '山',
    meanings: ['гора'],
    on: ['サン'],
    kun: ['やま'],
    strokes: 3,
    radical: '山 — гора',
    components: [],
  },
  獣: {
    character: '獣',
    meanings: ['зверь', 'животное'],
    on: ['ジュウ'],
    kun: ['けもの', 'けだもの'],
    strokes: 16,
    radical: '犬 — собака',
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