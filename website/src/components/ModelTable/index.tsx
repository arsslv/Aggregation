import {useState, type KeyboardEvent} from 'react';
import Heading from '@theme/Heading';
import {
  models, modelIds, tasks, criteria, directions, multimodal, snapshot,
  sources, cores, coreIds, nodes, links,
  type Model, type ModelId, type CoreId,
} from './models';
import styles from './styles.module.css';

type Selection = {kind: 'model'; id: ModelId} | {kind: 'core'; id: CoreId};
const coreName = (id: CoreId) => cores[id].t.join(' ');
const vendors = [...new Set(modelIds.map(id => models[id].vendor))].sort((a, b) => a.localeCompare(b, 'ru'));
const profileId = (id: ModelId) => `ai-profile-${id}`;
const onActivate = (event: KeyboardEvent<SVGGElement>, action: () => void) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    action();
  }
};

function Profile({model}: {model: Model}) {
  const {metrics} = model;
  return (
    <div className={styles.profile}>
      <div className={styles.twoCols}>
        <div><strong>Когда брать</strong><ul>{model.strengths.map(item => <li key={item}>{item}</li>)}</ul></div>
        <div><strong>Когда лучше не брать</strong><p>{model.notWhen}</p></div>
      </div>
      <ul className={styles.facts} aria-label="Возможности модели">{model.facts.map(item => <li key={item}>{item}</li>)}</ul>
      <p><strong>Встроенные функции:</strong> {model.specifics}</p>
      <div className={styles.metrics}>
        <strong>Данные исходного снимка · {snapshot}</strong>
        <dl>
          {metrics.intel != null && <><dt>Индекс интеллекта{metrics.version ? ` · ${metrics.version}` : ''}</dt><dd><meter min={0} max={100} value={metrics.intel} aria-label="Индекс интеллекта" /> {metrics.intel}/100</dd></>}
          <dt>Скорость</dt><dd>{metrics.speed}</dd>
          <dt>Контекст</dt><dd>{metrics.context}</dd>
          <dt>Условная стоимость</dt><dd>{metrics.cost === 0 ? 'Своё оборудование' : `${metrics.cost} из 3`}</dd>
        </dl>
        <p>{metrics.note}</p>
      </div>
    </div>
  );
}

export default function ModelTable() {
  const [taskId, setTaskId] = useState<string>();
  const [query, setQuery] = useState('');
  const [vendor, setVendor] = useState('');
  const [open, setOpen] = useState<Partial<Record<ModelId, boolean>>>({});
  const [selected, setSelected] = useState<Selection | null>(null);
  const task = tasks.find(item => item.id === taskId);
  const search = query.trim().toLocaleLowerCase('ru');
  const visible = modelIds.filter(id => {
    const model = models[id];
    return (!vendor || model.vendor === vendor) && `${model.name} ${model.vendor}`.toLocaleLowerCase('ru').includes(search);
  });
  const chosenModel = selected?.kind === 'model' ? selected.id : undefined;
  const chosenCore = selected?.kind === 'core' ? selected.id : undefined;
  const connected = chosenCore ? modelIds.filter(id => links[id].includes(chosenCore)) : [];

  function showProfile(id: ModelId) {
    setQuery('');
    setVendor('');
    setOpen(prev => ({...prev, [id]: true}));
    // Дождаться рендера после снятия фильтров, затем перенести фокус.
    requestAnimationFrame(() => {
      const button = document.getElementById(`${profileId(id)}-button`);
      button?.focus({preventScroll: true});
      button?.scrollIntoView({block: 'center'});
    });
  }

  return (
    <div className={styles.root}>
      <aside className={styles.snapshot}>
        <strong>AI-академия · снимок за {snapshot}</strong>
        <p>Критерии выбора живут дольше конкретных версий и цифр. Используй карту как отправную точку, а возможности, цены и рейтинги сверяй перед выбором.</p>
      </aside>

      <section aria-labelledby="ai-tasks">
        <Heading as="h2" id="ai-tasks">Выбираем тип задачи</Heading>
        <p>Нажми на задачу, чтобы получить рекомендацию и подсветить модель на карте.</p>
        <div className={styles.actions} role="group" aria-label="Тип задачи">
          {tasks.map(item => (
            <button type="button" className={styles.button} key={item.id} aria-pressed={taskId === item.id} onClick={() => {
              setTaskId(item.id);
              setSelected({kind: 'model', id: item.model});
            }}>{item.label}</button>
          ))}
        </div>
        <div className={styles.panel}>
          <div aria-live="polite">
            {task ? <>
              <p>{task.desc}</p>
              <p><strong className={styles.recommendation}>{models[task.model].name}</strong> — {task.why}</p>
              <p><strong>Примеры:</strong> {task.examples}</p>
              <p><strong>Альтернатива:</strong> {task.alt}</p>
            </> : <p>Выбери задачу — здесь появится подходящая модель.</p>}
          </div>
          {task && <button className={styles.button} type="button" onClick={() => showProfile(task.model)}>Открыть профиль →</button>}
        </div>
      </section>

      <section aria-labelledby="ai-profiles">
        <Heading as="h2" id="ai-profiles">Профили моделей</Heading>
        <div className={styles.filters}>
          <label>Модель или провайдер<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Например: Gemini" /></label>
          <label>Провайдер<select value={vendor} onChange={event => setVendor(event.target.value)}>
            <option value="">Все</option>
            {vendors.map(item => <option key={item}>{item}</option>)}
          </select></label>
        </div>
        <p className={styles.muted} role="status">{visible.length ? `Показано: ${visible.length} из ${modelIds.length}` : 'Ничего не найдено. Измени запрос или выбери другого провайдера.'}</p>
        <div className={styles.stack}>
          {visible.map(id => {
            const model = models[id];
            return <article className={styles.card} key={id}>
              <button type="button" className={styles.summary} id={`${profileId(id)}-button`} aria-expanded={!!open[id]} aria-controls={profileId(id)} onClick={() => setOpen(prev => ({...prev, [id]: !prev[id]}))}>
                <span><strong>{model.name}</strong><small>{model.vendor}</small></span>
                <span className={styles.muted}>{model.one}</span><span className={styles.chevron} aria-hidden="true">›</span>
              </button>
              <div id={profileId(id)} hidden={!open[id]}>{open[id] && <Profile model={model} />}</div>
            </article>;
          })}
        </div>
      </section>

      <section aria-labelledby="ai-criteria">
        <Heading as="h2" id="ai-criteria">Критерии выбора</Heading>
        <dl className={styles.criteria}>{criteria.map(([name, question, answer]) => <div key={name}><dt><strong>{name}</strong><span>{question}</span></dt><dd>{answer}</dd></div>)}</dl>
      </section>

      <section aria-labelledby="ai-directions">
        <Heading as="h2" id="ai-directions">Кто силён в каком направлении</Heading>
        <div className={styles.threeCols}>{directions.map(([direction, name, text]) => <div key={direction} className={styles.tile}>
          <small>{direction}</small><p><strong>{name}</strong></p><p>{text}</p>
        </div>)}</div>
        <p className={styles.sourceIntro}>За актуальными сравнениями — к лидербордам:</p>
        <ul>{sources.map(({url, label}) => <li key={url}><a href={url}>{label}</a></li>)}</ul>
      </section>

      <section aria-labelledby="ai-multimodal">
        <Heading as="h2" id="ai-multimodal">Мультимодальность</Heading>
        <p><strong>Вход</strong> — что модель понимает. <strong>Выход</strong> — что она генерирует.</p>
        <div className={styles.twoCols}>{multimodal.map(([label, text]) => <div className={styles.tile} key={label}><strong>{label}</strong><p>{text}</p></div>)}</div>
      </section>

      <section aria-labelledby="ai-map">
        <Heading as="h2" id="ai-map">Семантическая карта</Heading>
        <p>Сплошная линия — главная сильная сторона; пунктир — дополнительная. Выбери модель или сильную сторону на схеме либо в списке ниже.</p>
        <div className={styles.card}>
          <svg className={styles.graph} viewBox="158 11 1040 850" role="group" aria-label="Связи моделей и сильных сторон">
            <g aria-hidden="true">{modelIds.flatMap(id => links[id].map((core, index) => {
              const active = chosenModel === id || chosenCore === core;
              return <line key={`${id}-${core}`} x1={nodes[id].x} y1={nodes[id].y} x2={cores[core].x} y2={cores[core].y} className={styles.edge} data-active={active} data-dim={!!selected && !active} strokeDasharray={index > 0 ? '8 7' : undefined} />;
            }))}</g>
            {coreIds.map(id => {
              const {t, x, y} = cores[id];
              const active = chosenCore === id || !!(chosenModel && links[chosenModel].includes(id));
              const activate = () => setSelected({kind: 'core', id});
              return <g key={id} className={styles.node} data-active={active} tabIndex={0} role="button" aria-label={`Сильная сторона: ${coreName(id)}`} aria-pressed={chosenCore === id} onClick={activate} onKeyDown={event => onActivate(event, activate)}>
                <circle cx={x} cy={y} r={62}/>
                <text x={x} y={y - 6} textAnchor="middle">{t.map((line, i) => <tspan key={line} x={x} dy={i === 0 ? 0 : 19}>{line}</tspan>)}</text>
              </g>;
            })}
            {modelIds.map(id => {
              const {x, y, label} = nodes[id];
              const width = Math.max(100, label.length * 11 + 24);
              const activate = () => setSelected({kind: 'model', id});
              return <g key={id} className={styles.node} data-active={chosenModel === id || connected.includes(id)} role="button" tabIndex={0} aria-label={`Модель: ${models[id].name}`} aria-pressed={chosenModel === id} onClick={activate} onKeyDown={event => onActivate(event, activate)}>
                <rect x={x - width / 2} y={y - 24} width={width} height={48} rx={24}/>
                <text x={x} y={y + 6} textAnchor="middle">{label}</text>
              </g>;
            })}
          </svg>
          <div className={styles.mapInfo}>
            <div className={styles.actions}>
              <label className={styles.mapSelect}>Узел карты<select value={selected ? `${selected.kind}:${selected.id}` : ''} onChange={event => {
                const [kind, id] = event.target.value.split(':');
                setSelected(kind === 'model' ? {kind, id: id as ModelId} : kind === 'core' ? {kind, id: id as CoreId} : null);
              }}>
                <option value="">Все связи</option>
                <optgroup label="Модели">{modelIds.map(id => <option key={id} value={`model:${id}`}>{models[id].name}</option>)}</optgroup>
                <optgroup label="Сильные стороны">{coreIds.map(id => <option key={id} value={`core:${id}`}>{coreName(id)}</option>)}</optgroup>
              </select></label>
            </div>
            <div aria-live="polite">
              {chosenModel ? <><p><strong>{models[chosenModel].name}</strong> · {models[chosenModel].vendor}</p><p>{models[chosenModel].one}</p></> : chosenCore ? <><p><strong>{coreName(chosenCore)}</strong></p><p>{cores[chosenCore].about}</p></> : <p>Выбери узел, чтобы увидеть его связи.</p>}
            </div>
            <div className={styles.actions}>
              {chosenModel && links[chosenModel].map(id => <button key={id} type="button" className={styles.button} onClick={() => setSelected({kind: 'core', id})}>{coreName(id)}</button>)}
              {chosenModel && <button type="button" className={styles.button} onClick={() => showProfile(chosenModel)}>Открыть профиль →</button>}
              {connected.map(id => <button key={id} type="button" className={styles.button} onClick={() => setSelected({kind: 'model', id})}>{models[id].name}</button>)}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
