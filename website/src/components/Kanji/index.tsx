import {useState} from 'react';
import Link from '@docusaurus/Link';
import {entries, kanjiPath, type KanjiId, type KanjiEntry} from './entries';
import styles from './styles.module.css';

export function KanjiGrid() {
  const [query, setQuery] = useState('');
  const term = query.trim().toLocaleLowerCase('ru');

  const results = Object.entries(entries).filter(([, entry]) =>
    [entry.character, ...entry.meanings, ...entry.on, ...entry.kun]
      .some(value => value.toLocaleLowerCase('ru').includes(term)),
  );

  const groups = [
    {
      title: 'Простые',
      items: results.filter(([, entry]) => entry.components.length < 2),
    },
    {
      title: 'Составные',
      items: results.filter(([, entry]) => entry.components.length >= 2),
    },
  ];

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

      {groups.map(({title, items}) =>
        items.length > 0 && (
          <section key={title}>
            <h2>{title}</h2>

            <div className={styles.grid}>
              {items.map(([id, entry]) => (
                <Link
                  key={id}
                  to={`${kanjiPath}/${entry.character}/`}
                  className={styles.tile}>
                  <span lang="ja" className={styles.symbol}>{entry.character}</span>
                </Link>
              ))}
            </div>
          </section>
        ),
      )}
    </>
  );
}

function ReadingList({
  readings,
  meanings,
}: {
  readings: readonly string[];
  meanings?: Readonly<Record<string, string>>;
}) {
  const [message, setMessage] = useState('');

  function speak(reading: string) {
    setMessage('');

    if (!('speechSynthesis' in window)) {
      setMessage('Этот браузер не поддерживает озвучивание.');
      return;
    }

    const synth = window.speechSynthesis;
    const speech = new SpeechSynthesisUtterance(reading);
    speech.lang = 'ja-JP';

    const voice = synth.getVoices().find(v => /^ja(?:-|$)/i.test(v.lang));
    if (voice) speech.voice = voice;

    speech.onerror = event => {
      if (event.error !== 'canceled' && event.error !== 'interrupted') {
        setMessage('Не удалось озвучить чтение. Проверь, установлен ли японский голос.');
      }
    };

    synth.cancel();
    synth.speak(speech);
  }

  if (!readings.length) return <>—</>;

  return (
    <>
      <ul className={styles.bullets}>
        {readings.map(reading => (
          <li key={reading}>
            <span lang="ja">{reading}</span>{' '}
            <button
              type="button"
              onClick={() => speak(reading)}
              aria-label={`Озвучить чтение ${reading}`}>
              🔊
            </button>
            {meanings?.[reading] && (
              <span className={styles.readingMeaning}>{meanings[reading]}</span>
            )}
          </li>
        ))}
      </ul>
      {message && <div role="status">{message}</div>}
    </>
  );
}

export function KanjiCard({id}: {id: KanjiId}) {
  const entry: KanjiEntry = entries[id];

  return (
    <>
      <nav className={styles.kanjiTrail} aria-label="Хлебные крошки">
        <Link to="/" aria-label="Главная">⌂</Link>
        <span aria-hidden="true">›</span>
        <Link to="/memory">Память</Link>
        <span aria-hidden="true">›</span>
        <Link to={`${kanjiPath}/`}>Кандзи</Link>
        <span aria-hidden="true">›</span>
        <span lang="ja" aria-current="page">{entry.character}</span>
      </nav>

      <div className={styles.card}>
        <div lang="ja" className={styles.largeSymbol}>{entry.character}</div>
        <dl className={styles.facts}>
          <div><dt>Значение</dt><dd>
            <ul className={styles.bullets}>
              {entry.meanings.map(meaning => (
                <li key={meaning}>{meaning}</li>
              ))}
            </ul></dd></div>
          <div><dt>Онное чтение</dt><dd><ReadingList readings={entry.on} meanings={entry.readingMeanings} /></dd></div>
          <div><dt>Кунное чтение</dt><dd>
            {entry.kun.length
              ? <ReadingList readings={entry.kun} meanings={entry.readingMeanings} />
              : 'Нет общеупотребительного'}
          </dd></div>
          {/*<div><dt>Количество черт</dt><dd>{entry.strokes}</dd></div>
          <div><dt>Словарный радикал</dt><dd>{entry.radical}</dd></div>*/}
        </dl>
        {entry.components.length > 0 && (
          <section className={styles.partsPanel} aria-label="Из чего состоит">
            <h2 className={styles.partsHeading}>Из чего состоит</h2>

            <ul className={styles.partsList}>
              {entry.components.map(({symbol, label}) => (
                <li key={symbol} className={styles.part}>
                  <span lang="ja" className={styles.partSymbol}>{symbol}</span>
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {entry.note?.trim() && (
          <aside className={styles.note} aria-label="Примечание">
            <strong>Примечание</strong>
            <p>{entry.note}</p>
          </aside>
        )}
      </div>
    </>
  );
}