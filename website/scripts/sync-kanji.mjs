import {mkdir, writeFile} from 'node:fs/promises';
import {entries, kanjiPath} from '../src/components/Kanji/entries.ts';

const directory = new URL('../docs/memory/japanese/kanji/', import.meta.url);

await mkdir(directory, {recursive: true});

let created = 0;

for (const [id, {character}] of Object.entries(entries)) {
  const filename = `${character}.mdx`;

  const content = `---
title: ${JSON.stringify(character)}
hide_title: true
slug: ${kanjiPath}/${character}
displayed_sidebar: mainSidebar
---

import {KanjiCard} from '@site/src/components/Kanji';

<KanjiCard id=${JSON.stringify(id)} />
`;

  try {
    await writeFile(new URL(encodeURIComponent(filename), directory), content, {
      encoding: 'utf8',
      flag: 'wx',
    });
    console.log(`Создан: ${filename}`);
    created++;
  } catch (error) {
    // Файл уже есть — не перезаписываем ручные правки.
    if (error.code !== 'EEXIST') throw error;
  }
}

console.log(`Кандзи: создано новых страниц — ${created}`);