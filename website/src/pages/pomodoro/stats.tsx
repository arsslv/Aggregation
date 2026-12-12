import {useMemo, useRef, useState, type ChangeEvent} from 'react';
import Layout from '@theme/Layout';
import BrowserOnly from '@docusaurus/BrowserOnly';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {usePomodoro} from '@site/src/components/Pomodoro/PomodoroContext';
import {
  buildPomodoroAnalytics,
  formatFullDate,
  formatHourRange,
  formatMinutesRu,
  formatTimeStamp,
  generateDemoSegments,
  pad2,
  toLocalDateKey,
} from '@site/src/lib/pomodoro/analytics';
import type {DailyStat, HourlyAverageStat, StatsPeriod} from '@site/src/lib/pomodoro/types';
import styles from './stats.module.css';

const PERIOD_OPTIONS: Array<{value: StatsPeriod; label: string}> = [
  {value: '7d', label: '7 дней'},
  {value: '14d', label: '14 дней'},
  {value: '30d', label: '30 дней'},
  {value: '90d', label: '90 дней'},
  {value: 'all', label: 'Всё время'},
];

const HOURS = Array.from({length: 24}, (_, i) => i);

function getHeatLevel(minutes: number): 0 | 1 | 2 | 3 | 4 {
  if (minutes <= 0) return 0;
  if (minutes < 15) return 1;
  if (minutes < 30) return 2;
  if (minutes < 45) return 3;
  return 4;
}

function DailyTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{payload: DailyStat}>;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className={styles.tooltip}>
      <strong>{item.fullLabel}</strong>
      <div>Фокус: {formatMinutesRu(item.totalMinutes)}</div>
      <div className={styles.tooltipMuted}>{item.totalHours} ч</div>
    </div>
  );
}

function HourlyTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{payload: HourlyAverageStat}>;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className={styles.tooltip}>
      <strong>{formatHourRange(item.hour)}</strong>
      <div>Среднее за период: {item.avgMinutes} мин/день</div>
      <div className={styles.tooltipMuted}>
        В активные дни: {item.avgActiveDaysMinutes} мин · Всего: {formatMinutesRu(item.totalMinutes)}
      </div>
    </div>
  );
}

function PomodoroStatsContent() {
  const {
    hydrated,
    history,
    removeSegment,
    clearHistory,
    importHistoryJson,
    setWidgetOpen,
  } = usePomodoro();

  const [period, setPeriod] = useState<StatsPeriod>('14d');
  const [demoMode, setDemoMode] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{
    dateLabel: string;
    hour: number;
    minutes: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const demoSegments = useMemo(() => (demoMode ? generateDemoSegments() : []), [demoMode]);
  const activeSegments = demoMode ? demoSegments : history;

  const analytics = useMemo(
    () => buildPomodoroAnalytics(activeSegments, period),
    [activeSegments, period],
  );

  const recentSegments = useMemo(
    () => [...activeSegments].sort((a, b) => b.startedAt - a.startedAt).slice(0, 25),
    [activeSegments],
  );

  function handleExport() {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 1,
      segments: history,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pomodoro-history-${toLocalDateKey(new Date())}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMsg(`Экспортировано отрезков: ${history.length}.`);
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const added = importHistoryJson(text);
      setDemoMode(false);
      setStatusMsg(
        added > 0
          ? `Импортировано новых отрезков: ${added}.`
          : 'Новых отрезков не найдено (все уже есть в истории).',
      );
    } catch (error) {
      setStatusMsg(
        error instanceof Error ? `Ошибка импорта: ${error.message}` : 'Не удалось прочитать JSON-файл.',
      );
    }
  }

  function handleClear() {
    if (history.length === 0) return;
    if (window.confirm('Удалить всю сохранённую историю Pomodoro в этом браузере?')) {
      clearHistory();
      setStatusMsg('История очищена.');
    }
  }

  if (!hydrated) {
    return (
      <main className={styles.page}>
        <p className={styles.muted}>Загрузка статистики…</p>
      </main>
    );
  }

  const {summary} = analytics;

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div>
          <h1 className={styles.title}>Статистика Pomodoro</h1>
          <p className={styles.subtitle}>
            Сколько времени ты проводишь в концентрации по дням и в какие часы суток фокус
            получается лучше всего. Отрезки автоматически разбиваются по границам часов и суток.
          </p>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.periodGroup} role="group" aria-label="Период статистики">
            {PERIOD_OPTIONS.map(opt => (
              <button
                key={opt.value}
                type="button"
                className={styles.periodBtn}
                aria-pressed={period === opt.value}
                onClick={() => setPeriod(opt.value)}>
                {opt.label}
              </button>
            ))}
          </div>

          <div className={styles.utilityActions}>
            <button
              type="button"
              className={styles.actionBtn}
              aria-pressed={demoMode}
              onClick={() => {
                setDemoMode(prev => !prev);
                setStatusMsg(null);
              }}>
              {demoMode ? 'Вернуться к моим данным' : 'Демо-данные'}
            </button>
            <button
              type="button"
              className={styles.actionBtn}
              onClick={() => setWidgetOpen(true)}>
              Открыть таймер
            </button>
          </div>
        </div>
      </header>

      {demoMode && (
        <aside className={styles.banner} role="status">
          <strong>Режим предпросмотра (демо-данные).</strong> Твоя реальная история в{' '}
          <code>localStorage</code> не изменена.
        </aside>
      )}

      {!demoMode && history.length === 0 && (
        <aside className={styles.banner} role="status">
          <strong>Пока нет записанных отрезков фокуса.</strong> Запусти таймер в правом нижнем углу —
          после паузы или завершения интервала статистика появится здесь. Или нажми «Демо-данные», чтобы
          посмотреть графики заранее.
        </aside>
      )}

      {statusMsg && (
        <p className={styles.statusNotice} role="status">
          {statusMsg}
        </p>
      )}

      {/* Summary KPI cards */}
      <section className={styles.kpiGrid} aria-label="Сводка за период">
        <article className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Всего в фокусе</span>
          <strong className={styles.kpiValue}>{formatMinutesRu(summary.totalMinutes)}</strong>
          <span className={styles.kpiHint}>
            Отрезков за период: {summary.segmentsCount}
          </span>
        </article>

        <article className={styles.kpiCard}>
          <span className={styles.kpiLabel}>В среднем в день</span>
          <strong className={styles.kpiValue}>{formatMinutesRu(summary.avgMinutesPerDay)}</strong>
          <span className={styles.kpiHint}>
            Активных дней: {summary.activeDays} из {summary.periodDays} (
            {formatMinutesRu(summary.avgMinutesPerActiveDay)} в активный день)
          </span>
        </article>

        <article className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Самый продуктивный час</span>
          <strong className={styles.kpiValue}>
            {summary.peakHour !== null ? formatHourRange(summary.peakHour) : '—'}
          </strong>
          <span className={styles.kpiHint}>
            {summary.peakHour !== null
              ? `В среднем ${summary.peakHourAvgMinutes} мин за выбранный период`
              : 'Появится после первых сессий'}
          </span>
        </article>

        <article className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Лучшее время суток</span>
          <strong className={styles.kpiValue}>
            {summary.bestDayPart ? summary.bestDayPart.label : '—'}
          </strong>
          <span className={styles.kpiHint}>
            {summary.bestDayPart
              ? `${summary.bestDayPart.range} · ${summary.bestDayPart.sharePercent}% всего фокуса`
              : 'Утро / День / Вечер / Ночь'}
          </span>
        </article>
      </section>

      {/* Daily hours bar chart */}
      <section className={styles.card} aria-labelledby="daily-chart-heading">
        <div className={styles.cardHeader}>
          <div>
            <h2 id="daily-chart-heading">Концентрация по дням (часы)</h2>
            <p className={styles.muted}>
              Суммарное время фактического фокуса за каждый календарный день
            </p>
          </div>
        </div>

        <div className={styles.chartWrap}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={analytics.daily} margin={{top: 8, right: 12, left: -12, bottom: 4}}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--agg-border)" vertical={false} />
              <XAxis
                dataKey="shortLabel"
                stroke="var(--agg-muted)"
                fontSize={12}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                stroke="var(--agg-muted)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                unit=" ч"
                allowDecimals
              />
              <Tooltip content={<DailyTooltip />} cursor={{fill: 'var(--agg-soft)'}} />
              <Bar
                dataKey="totalHours"
                name="Часы фокуса"
                fill="var(--agg-accent)"
                radius={[6, 6, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Hourly average + Heatmap */}
      <section className={styles.card} aria-labelledby="hourly-chart-heading">
        <div className={styles.cardHeader}>
          <div>
            <h2 id="hourly-chart-heading">Распределение по часам</h2>
          </div>
        </div>

        <div className={styles.chartWrap}>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart
              data={analytics.hourlyAverage}
              margin={{top: 8, right: 12, left: -12, bottom: 4}}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--agg-border)" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="var(--agg-muted)"
                fontSize={11}
                tickLine={false}
                interval={0}
              />
              <YAxis
                stroke="var(--agg-muted)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                unit=" м"
              />
              <Tooltip content={<HourlyTooltip />} cursor={{fill: 'var(--agg-soft)'}} />
              <Bar dataKey="avgMinutes" name="Средние минуты" radius={[5, 5, 0, 0]} maxBarSize={28}>
                {analytics.hourlyAverage.map(entry => (
                  <Cell
                    key={entry.hour}
                    fill={
                      summary.peakHour === entry.hour && entry.avgMinutes > 0
                        ? 'var(--callout-done)'
                        : 'var(--agg-accent)'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.heatmapHeader}>
          <span className={styles.heatmapCaption}>
            {hoveredCell
              ? `${hoveredCell.dateLabel}, ${formatHourRange(hoveredCell.hour)} — ${formatMinutesRu(hoveredCell.minutes)}`
              : 'Наведи на ячейку тепловой карты, чтобы увидеть точные минуты фокуса.'}
          </span>
          <div className={styles.legend} aria-label="Шкала интенсивности минут фокуса">
            <span>0 мин</span>
            <span className={styles.legendCell} data-level="0" />
            <span className={styles.legendCell} data-level="1" />
            <span className={styles.legendCell} data-level="2" />
            <span className={styles.legendCell} data-level="3" />
            <span className={styles.legendCell} data-level="4" />
            <span>45–60 мин</span>
          </div>
        </div>

        <div className={styles.heatmapScroll}>
          <div className={styles.heatmapGrid} role="grid" aria-label="Тепловая карта фокуса по дням и часам">
            {/* Header row */}
            <div className={styles.heatmapRow} role="row">
              <div className={styles.heatmapDayHead} role="columnheader">
                День
              </div>
              {HOURS.map(hour => (
                <div key={hour} className={styles.heatmapHourHead} role="columnheader">
                  {pad2(hour)}
                </div>
              ))}
              <div className={styles.heatmapTotalHead} role="columnheader">
                Итого
              </div>
            </div>

            {/* Day rows */}
            {analytics.heatmap.map(row => (
              <div key={row.dateKey} className={styles.heatmapRow} role="row">
                <div className={styles.heatmapDayLabel} role="rowheader" title={row.fullLabel}>
                  {row.label}
                </div>
                {row.hours.map((minutes, hour) => {
                  const level = getHeatLevel(minutes);
                  const title = `${row.fullLabel}, ${formatHourRange(hour)}: ${formatMinutesRu(minutes)}`;
                  return (
                    <div
                      key={hour}
                      role="gridcell"
                      tabIndex={0}
                      className={styles.heatCell}
                      data-level={level}
                      title={title}
                      aria-label={title}
                      onMouseEnter={() =>
                        setHoveredCell({dateLabel: row.fullLabel, hour, minutes})
                      }
                      onFocus={() => setHoveredCell({dateLabel: row.fullLabel, hour, minutes})}
                      onMouseLeave={() => setHoveredCell(null)}
                      onBlur={() => setHoveredCell(null)}
                    />
                  );
                })}
                <div className={styles.heatmapRowTotal}>
                  {row.totalMinutes > 0 ? formatMinutesRu(row.totalMinutes) : '—'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent segments & data backup */}
      <section className={styles.card} aria-labelledby="history-heading">
        <div className={styles.cardHeader}>
          <div>
            <h2 id="history-heading">Последние отрезки фокуса и данные</h2>
            <p className={styles.muted}>
              История хранится локально в <code>localStorage</code> этого браузера. Можно выгрузить
              резервную копию в JSON или перенести её на другое устройство.
            </p>
          </div>

          <div className={styles.utilityActions}>
            <button
              type="button"
              className={styles.actionBtn}
              onClick={handleExport}
              disabled={history.length === 0}>
              Экспорт JSON
            </button>
            <button
              type="button"
              className={styles.actionBtn}
              onClick={() => fileInputRef.current?.click()}>
              Импорт JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className={styles.hiddenInput}
              onChange={handleImport}
            />
            <button
              type="button"
              className={styles.dangerBtn}
              onClick={handleClear}
              disabled={history.length === 0}>
              Очистить
            </button>
          </div>
        </div>

        {recentSegments.length === 0 ? (
          <p className={styles.muted}>Отрезков пока нет.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.historyTable}>
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Интервал</th>
                  <th>Длительность</th>
                  {!demoMode && <th aria-label="Действия" />}
                </tr>
              </thead>
              <tbody>
                {recentSegments.map(seg => {
                  const startDateKey = toLocalDateKey(new Date(seg.startedAt));
                  const endDateKey = toLocalDateKey(new Date(seg.endedAt));
                  const minutes = (seg.endedAt - seg.startedAt) / 60_000;
                  return (
                    <tr key={seg.id}>
                      <td>
                        {formatFullDate(startDateKey)}
                        {startDateKey !== endDateKey ? ` → ${formatFullDate(endDateKey)}` : ''}
                      </td>
                      <td className={styles.mono}>
                        {formatTimeStamp(seg.startedAt)}–{formatTimeStamp(seg.endedAt)}
                      </td>
                      <td>{formatMinutesRu(minutes)}</td>
                      {!demoMode && (
                        <td className={styles.actionCell}>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            onClick={() => removeSegment(seg.id)}
                            aria-label="Удалить отрезок"
                            title="Удалить отрезок">
                            ✕
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default function PomodoroStatsPage() {
  return (
    <Layout
      title="Статистика Pomodoro"
      description="Статистика концентрации Pomodoro по дням и почасовая тепловая карта">
      <BrowserOnly
        fallback={
          <main className={styles.page}>
            <h1 className={styles.title}>Статистика Pomodoro</h1>
            <p className={styles.muted}>Загрузка графиков…</p>
          </main>
        }>
        {() => <PomodoroStatsContent />}
      </BrowserOnly>
    </Layout>
  );
}
