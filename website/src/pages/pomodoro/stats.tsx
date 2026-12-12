import {useMemo, useRef, useState, type ChangeEvent, type FormEvent} from 'react';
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
  UNTAGGED_ACTIVITY_LABEL,
  buildPomodoroAnalytics,
  formatFullDate,
  formatHourRange,
  formatMinutesRu,
  formatTimeStamp,
  generateDemoSegments,
  normalizeActivityKey,
  pad2,
  toLocalDateKey,
} from '@site/src/lib/pomodoro/analytics';
import type {
  ActivityStat,
  DailyStat,
  HourlyAverageStat,
  StatsPeriod,
} from '@site/src/lib/pomodoro/types';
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

function ActivityTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{payload: ActivityStat}>;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className={styles.tooltip}>
      <strong>{item.label}</strong>
      <div>
        Фокус: {formatMinutesRu(item.totalMinutes)} ({item.sharePercent}%)
      </div>
      <div className={styles.tooltipMuted}>
        {item.totalHours} ч · отрезков: {item.segmentsCount}
      </div>
    </div>
  );
}

function PomodoroStatsContent() {
  const {
    hydrated,
    history,
    syncConfig,
    syncState,
    updateSegmentActivity,
    removeSegment,
    clearHistory,
    importHistoryJson,
    connectCloudSync,
    disconnectCloudSync,
    syncNow,
    setWidgetOpen,
  } = usePomodoro();

  const [period, setPeriod] = useState<StatsPeriod>('14d');
  const [activityFilter, setActivityFilter] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState('');
  const [showSyncSettings, setShowSyncSettings] = useState(false);
  const [endpointDraft, setEndpointDraft] = useState('');
  const [tokenDraft, setTokenDraft] = useState('');
  const [syncFormError, setSyncFormError] = useState<string | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{
    dateLabel: string;
    hour: number;
    minutes: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const demoSegments = useMemo(() => (demoMode ? generateDemoSegments() : []), [demoMode]);
  const activeSegments = demoMode ? demoSegments : history;

  // Unfiltered analytics for the period (used to render the full activity breakdown & filter chips)
  const overallAnalytics = useMemo(
    () => buildPomodoroAnalytics(activeSegments, period),
    [activeSegments, period],
  );

  // Filtered analytics when a specific activity is selected
  const analytics = useMemo(
    () =>
      activityFilter === null
        ? overallAnalytics
        : buildPomodoroAnalytics(activeSegments, period, new Date(), activityFilter),
    [overallAnalytics, activeSegments, period, activityFilter],
  );

  const selectedActivityLabel = useMemo(() => {
    if (activityFilter === null) return null;
    const match = overallAnalytics.activities.find(item => item.key === activityFilter);
    return match ? match.label : activityFilter || UNTAGGED_ACTIVITY_LABEL;
  }, [activityFilter, overallAnalytics.activities]);

  const recentSegments = useMemo(() => {
    const base =
      activityFilter === null
        ? activeSegments
        : activeSegments.filter(seg => normalizeActivityKey(seg.activity) === activityFilter);
    return [...base].sort((a, b) => b.startedAt - a.startedAt).slice(0, 25);
  }, [activeSegments, activityFilter]);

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
    const prompt = syncState.enabled
      ? 'Удалить всю сохранённую историю Pomodoro (включая синхронизированную базу Cloudflare D1)?'
      : 'Удалить всю сохранённую историю Pomodoro в этом браузере?';
    if (window.confirm(prompt)) {
      clearHistory();
      setStatusMsg('История очищена.');
    }
  }

  function openSyncSettings() {
    setEndpointDraft(syncConfig?.endpoint ?? '');
    setTokenDraft(syncConfig?.token ?? '');
    setSyncFormError(null);
    setShowSyncSettings(true);
  }

  async function handleConnectSync(event: FormEvent) {
    event.preventDefault();
    setSyncFormError(null);
    try {
      await connectCloudSync({endpoint: endpointDraft, token: tokenDraft});
      setShowSyncSettings(false);
      setStatusMsg('Облачная синхронизация Cloudflare D1 подключена и синхронизирована.');
    } catch (error) {
      setSyncFormError(
        error instanceof Error ? error.message : 'Не удалось подключиться к Worker.',
      );
    }
  }

  async function handleManualSync() {
    const ok = await syncNow();
    if (ok) {
      setStatusMsg('Данные синхронизированы с Cloudflare D1.');
    }
  }

  function handleDisconnectSync() {
    if (
      window.confirm(
        'Отключить облачную синхронизацию на этом устройстве? Локальная история и данные в D1 останутся нетронутыми.',
      )
    ) {
      disconnectCloudSync();
      setShowSyncSettings(false);
      setStatusMsg('Облачная синхронизация отключена на этом устройстве.');
    }
  }

  const syncStatusLabel = !syncState.enabled
    ? 'Не подключена (только этот браузер)'
    : syncState.status === 'syncing'
      ? 'Синхронизация…'
      : syncState.status === 'error'
        ? `Ошибка: ${syncState.error ?? 'не удалось связаться с Worker'}`
        : syncState.lastSyncedAt
          ? `Синхронизировано в ${formatTimeStamp(syncState.lastSyncedAt)}`
          : 'Подключена';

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
          <h1 className={styles.title}>Статистика</h1>
          <p className={styles.subtitle}>
            Сколько времени я провожу в концентрации с разбивкой по времени/задачам.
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
                setActivityFilter(null);
                setEditingId(null);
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

      {selectedActivityLabel && (
        <aside className={styles.filterBanner} role="status">
          <span>
            Фильтр по деятельности: <strong>{selectedActivityLabel}</strong>
          </span>
          <button
            type="button"
            className={styles.actionBtn}
            onClick={() => setActivityFilter(null)}>
            Показать все задачи
          </button>
        </aside>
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

        <article className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Главная деятельность</span>
          <strong className={styles.kpiValue} title={overallAnalytics.summary.topActivity?.label}>
            {overallAnalytics.summary.topActivity
              ? overallAnalytics.summary.topActivity.label
              : '—'}
          </strong>
          <span className={styles.kpiHint}>
            {overallAnalytics.summary.topActivity
              ? `${formatMinutesRu(overallAnalytics.summary.topActivity.totalMinutes)} · ${overallAnalytics.summary.topActivity.sharePercent}% периода`
              : 'Укажи задачу в таймере перед стартом'}
          </span>
        </article>
      </section>

      {/* Activity breakdown */}
      <section className={styles.card} aria-labelledby="activities-chart-heading">
        <div className={styles.cardHeader}>
          <div>
            <h2 id="activities-chart-heading">Распределение по видам деятельности</h2>
            <p className={styles.muted}>
              На какие задачи ушло больше всего концентрации за выбранный период. Нажми на любую
              деятельность, чтобы отфильтровать графики и тепловую карту по ней.
            </p>
          </div>
          {activityFilter !== null && (
            <button
              type="button"
              className={styles.actionBtn}
              onClick={() => setActivityFilter(null)}>
              Сбросить фильтр
            </button>
          )}
        </div>

        {overallAnalytics.activities.length === 0 ? (
          <p className={styles.muted}>
            За выбранный период пока нет данных по видам деятельности.
          </p>
        ) : (
          <div className={styles.activityLayout}>
            <div className={styles.chartWrap}>
              <ResponsiveContainer
                width="100%"
                height={Math.max(180, Math.min(360, overallAnalytics.activities.length * 42 + 36))}>
                <BarChart
                  data={overallAnalytics.activities.slice(0, 10)}
                  layout="vertical"
                  margin={{top: 4, right: 20, left: 8, bottom: 4}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--agg-border)" horizontal={false} />
                  <XAxis
                    type="number"
                    stroke="var(--agg-muted)"
                    fontSize={12}
                    tickLine={false}
                    unit=" ч"
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={140}
                    stroke="var(--agg-muted)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<ActivityTooltip />} cursor={{fill: 'var(--agg-soft)'}} />
                  <Bar
                    dataKey="totalHours"
                    name="Часы фокуса"
                    radius={[0, 6, 6, 0]}
                    maxBarSize={26}
                    onClick={entry => {
                      const key = (entry as unknown as ActivityStat | undefined)?.key;
                      if (typeof key === 'string') {
                        setActivityFilter(prev => (prev === key ? null : key));
                      }
                    }}
                    style={{cursor: 'pointer'}}>
                    {overallAnalytics.activities.slice(0, 10).map(item => (
                      <Cell
                        key={item.key}
                        fill={
                          activityFilter === item.key
                            ? 'var(--callout-done)'
                            : activityFilter !== null
                              ? 'color-mix(in srgb, var(--agg-accent) 35%, var(--agg-soft))'
                              : 'var(--agg-accent)'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <ul className={styles.activityList} aria-label="Список видов деятельности">
              {overallAnalytics.activities.map(item => {
                const isSelected = activityFilter === item.key;
                return (
                  <li key={item.key}>
                    <button
                      type="button"
                      className={styles.activityRowBtn}
                      aria-pressed={isSelected}
                      onClick={() => setActivityFilter(prev => (prev === item.key ? null : item.key))}>
                      <div className={styles.activityRowTop}>
                        <span className={styles.activityName}>{item.label}</span>
                        <span className={styles.activityMeta}>
                          <strong>{formatMinutesRu(item.totalMinutes)}</strong> · {item.sharePercent}%
                        </span>
                      </div>
                      <div className={styles.activityBarTrack} aria-hidden="true">
                        <div
                          className={styles.activityBarFill}
                          style={{width: `${Math.max(2, item.sharePercent)}%`}}
                        />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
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

      {/* Cloud Sync (Cloudflare Workers + D1) */}
      <section className={styles.card} aria-labelledby="cloud-sync-heading">
        <div className={styles.cardHeader}>
          <div>
            <h2 id="cloud-sync-heading" className={styles.syncHeading}>
              <span>Облачная синхронизация (Cloudflare D1)</span>
              <span
                className={styles.syncBadge}
                data-status={syncState.status}>
                {syncState.enabled
                  ? syncState.status === 'syncing'
                    ? 'Синхронизация…'
                    : syncState.status === 'error'
                      ? 'Ошибка'
                      : 'Подключено'
                  : 'Локально'}
              </span>
            </h2>
            <p className={styles.muted}>
              {syncStatusLabel}
              {syncConfig ? ` · ${syncConfig.endpoint}` : ''}
            </p>
          </div>

          <div className={styles.utilityActions}>
            {syncState.enabled ? (
              <>
                <button
                  type="button"
                  className={styles.actionBtn}
                  disabled={syncState.status === 'syncing'}
                  onClick={() => void handleManualSync()}>
                  {syncState.status === 'syncing' ? 'Синхронизация…' : 'Синхронизировать'}
                </button>
                <button
                  type="button"
                  className={styles.actionBtn}
                  onClick={() => (showSyncSettings ? setShowSyncSettings(false) : openSyncSettings())}>
                  {showSyncSettings ? 'Скрыть настройки' : 'Настройки'}
                </button>
                <button
                  type="button"
                  className={styles.dangerBtn}
                  onClick={handleDisconnectSync}>
                  Отключить
                </button>
              </>
            ) : (
              <button
                type="button"
                className={styles.actionBtn}
                onClick={() => (showSyncSettings ? setShowSyncSettings(false) : openSyncSettings())}>
                {showSyncSettings ? 'Скрыть форму' : 'Подключить Cloudflare D1'}
              </button>
            )}
          </div>
        </div>

        {showSyncSettings && (
          <form className={styles.syncForm} onSubmit={event => void handleConnectSync(event)}>
            <div className={styles.syncFields}>
              <label className={styles.syncField}>
                <span>URL Worker</span>
                <input
                  type="url"
                  required
                  placeholder="https://aggregation-pomodoro-sync.your-subdomain.workers.dev"
                  value={endpointDraft}
                  onChange={event => setEndpointDraft(event.target.value)}
                  className={styles.syncInput}
                />
              </label>

              <label className={styles.syncField}>
                <span>Токен синхронизации (SYNC_TOKEN)</span>
                <input
                  type="password"
                  required
                  autoComplete="off"
                  placeholder="Секретный токен из wrangler secret put SYNC_TOKEN"
                  value={tokenDraft}
                  onChange={event => setTokenDraft(event.target.value)}
                  className={styles.syncInput}
                />
              </label>
            </div>

            {syncFormError && (
              <p className={styles.syncError} role="alert">
                {syncFormError}
              </p>
            )}

            <div className={styles.syncFormActions}>
              <button
                type="submit"
                className={styles.primaryBtn}
                disabled={syncState.status === 'syncing'}>
                {syncState.status === 'syncing'
                  ? 'Проверка и синхронизация…'
                  : 'Подключить и синхронизировать'}
              </button>
              <button
                type="button"
                className={styles.actionBtn}
                onClick={() => setShowSyncSettings(false)}>
                Отмена
              </button>
              <span className={styles.syncHint}>
                Токен хранится только в <code>localStorage</code> этого браузера и не попадает в
                исходный код сайта.
              </span>
            </div>
          </form>
        )}
      </section>

      {/* Recent segments & data backup */}
      <section className={styles.card} aria-labelledby="history-heading">
        <div className={styles.cardHeader}>
          <div>
            <h2 id="history-heading">Последние отрезки фокуса и данные</h2>
            <p className={styles.muted}>
              {syncState.enabled
                ? 'Локальный кэш синхронизируется с базой Cloudflare D1. Также доступна выгрузка и импорт JSON.'
                : 'История хранится локально в localStorage этого браузера. Можно подключить Cloudflare D1 выше или переносить данные через JSON.'}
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
                  <th>Деятельность</th>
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
                  const isEditing = !demoMode && editingId === seg.id;
                  return (
                    <tr key={seg.id}>
                      <td>
                        {formatFullDate(startDateKey)}
                        {startDateKey !== endDateKey ? ` → ${formatFullDate(endDateKey)}` : ''}
                      </td>
                      <td>
                        {isEditing ? (
                          <form
                            className={styles.inlineEditForm}
                            onSubmit={event => {
                              event.preventDefault();
                              updateSegmentActivity(seg.id, editingDraft);
                              setEditingId(null);
                            }}>
                            <input
                              type="text"
                              maxLength={80}
                              value={editingDraft}
                              onChange={event => setEditingDraft(event.target.value)}
                              placeholder="Название задачи"
                              className={styles.inlineEditInput}
                              autoFocus
                            />
                            <button type="submit" className={styles.inlineSaveBtn}>
                              Ок
                            </button>
                            <button
                              type="button"
                              className={styles.inlineCancelBtn}
                              onClick={() => setEditingId(null)}>
                              ✕
                            </button>
                          </form>
                        ) : (
                          <span className={styles.activityCell}>
                            <span
                              className={
                                seg.activity ? styles.activityBadge : styles.activityUntagged
                              }>
                              {seg.activity || UNTAGGED_ACTIVITY_LABEL}
                            </span>
                            {!demoMode && (
                              <button
                                type="button"
                                className={styles.editBtn}
                                onClick={() => {
                                  setEditingId(seg.id);
                                  setEditingDraft(seg.activity ?? '');
                                }}
                                aria-label="Изменить название деятельности"
                                title="Изменить название">
                                ✎
                              </button>
                            )}
                          </span>
                        )}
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
