type KanjiEntry = {
  character: string;
  meanings: string[];
  on: string[];
  kun: string[];
  strokes: number;
  radical: string;
  components: string[];
};

export const entries = {
  礼: {
    character: '礼',
    meanings: ['этикет', 'вежливость', 'поклон', 'благодарность'],
    on: ['レイ', 'ライ'],
    kun: [],
    strokes: 5,
    radical: '示（礻） — знак, указание',
    components: ['礻', '乚'],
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
    components: ['⺍', '田', '口', '犬'],
  },
} satisfies Record<string, KanjiEntry>;

export type KanjiId = keyof typeof entries;

export const kanjiPath = '/memory/japanese/kanji';