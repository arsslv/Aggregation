import {useState} from 'react';
import Link from '@docusaurus/Link';
import {entries, kanjiPath, type KanjiId} from './entries';
import styles from './styles.module.css';

export function KanjiGrid() {
  const [query, setQuery] = useState('');
  const term = query.trim().toLocaleLowerCase('ru');

  const results = Object.entries(entries).filter(([, entry]) =>
    [entry.character, ...entry.meanings, ...entry.on, ...entry.kun]
      .some(value => value.toLocaleLowerCase('ru').includes(term)),
  );

  return (
    <>
      <label className={styles.search}>
        Найти кандзи
        <input
          type="search"
          placeholder="Например: 山, やま или гора"
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
      </label>

      {results.length === 0 && <p role="status">Ничего не найдено.</p>}

      <div className={styles.grid}>
        {results.map(([id, entry]) => (
          <Link key={id} to={`${kanjiPath}/${id}/`} className={styles.tile}>
            <span lang="ja" className={styles.symbol}>{entry.character}</span>
            <span>{entry.meanings[0]}</span>
          </Link>
        ))}
      </div>
    </>
  );
}

export function KanjiCard({id}: {id: KanjiId}) {
  const entry = entries[id];

  return (
    <>
      <p><Link 
      key={id}
      to={`${kanjiPath}/${entry.character}/`}
      className={styles.tile}>← Все кандзи</Link></p>

      <div className={styles.card}>
        <div lang="ja" className={styles.largeSymbol}>{entry.character}</div>

        <dl className={styles.facts}>
          <div><dt>Значения</dt><dd>{entry.meanings.join(', ')}</dd></div>
          <div><dt>Онное чтение</dt><dd lang="ja">{entry.on.join('、') || '—'}</dd></div>
          <div><dt>Кунное чтение</dt><dd lang={entry.kun.length ? 'ja' : undefined}>
            {entry.kun.join('、') || 'Нет общеупотребительного'}
          </dd></div>
          <div><dt>Количество черт</dt><dd>{entry.strokes}</dd></div>
          <div><dt>Словарный радикал</dt><dd>{entry.radical}</dd></div>
          <div><dt>Компоненты</dt><dd lang={entry.components.length ? 'ja' : undefined}>
            {entry.components.join(' · ') || 'Совпадает с радикалом'}
          </dd></div>
        </dl>
      </div>
    </>
  );
}