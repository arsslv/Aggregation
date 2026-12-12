import {useState, type FormEvent} from 'react';
import Link from '@docusaurus/Link';
import {PHASE_LABELS, usePomodoro} from './PomodoroContext';
import {formatCountdown, formatMinutesRu} from '@site/src/lib/pomodoro/analytics';
import {getPhaseDurationMs} from '@site/src/lib/pomodoro/storage';
import type {PomodoroPhase} from '@site/src/lib/pomodoro/types';
import styles from './PomodoroWidget.module.css';

const PHASES: PomodoroPhase[] = ['focus', 'shortBreak', 'longBreak'];

export function PomodoroWidget() {
  const {
    hydrated,
    timer,
    settings,
    recentActivities,
    remainingMs,
    todayFocusMinutes,
    widgetOpen,
    setWidgetOpen,
    setActivity,
    start,
    pause,
    reset,
    switchPhase,
    updateSettings,
  } = usePomodoro();

  const [showSettings, setShowSettings] = useState(false);
  const [focusDraft, setFocusDraft] = useState(String(settings.focusMinutes));
  const [shortDraft, setShortDraft] = useState(String(settings.shortBreakMinutes));
  const [longDraft, setLongDraft] = useState(String(settings.longBreakMinutes));
  const [cyclesDraft, setCyclesDraft] = useState(String(settings.cyclesBeforeLongBreak));

  if (!hydrated) {
    return null;
  }

  const totalPhaseMs = getPhaseDurationMs(timer.phase, settings);
  const progress =
    totalPhaseMs > 0
      ? Math.min(100, Math.max(0, ((totalPhaseMs - remainingMs) / totalPhaseMs) * 100))
      : 0;
  const countdown = formatCountdown(remainingMs);
  const isRunning = timer.status === 'running';
  const isFocus = timer.phase === 'focus';

  function openSettings() {
    setFocusDraft(String(settings.focusMinutes));
    setShortDraft(String(settings.shortBreakMinutes));
    setLongDraft(String(settings.longBreakMinutes));
    setCyclesDraft(String(settings.cyclesBeforeLongBreak));
    setShowSettings(true);
  }

  function handleSaveSettings(event: FormEvent) {
    event.preventDefault();
    const parse = (raw: string, min: number, max: number, fallback: number) => {
      const num = Number(raw);
      if (!Number.isFinite(num)) return fallback;
      return Math.min(max, Math.max(min, Math.round(num)));
    };
    updateSettings({
      focusMinutes: parse(focusDraft, 1, 180, settings.focusMinutes),
      shortBreakMinutes: parse(shortDraft, 1, 60, settings.shortBreakMinutes),
      longBreakMinutes: parse(longDraft, 1, 90, settings.longBreakMinutes),
      cyclesBeforeLongBreak: parse(cyclesDraft, 1, 12, settings.cyclesBeforeLongBreak),
      soundEnabled: settings.soundEnabled,
    });
    setShowSettings(false);
  }

  if (!widgetOpen) {
    const trimmedActivity = timer.activity.trim();
    const collapsedLabel = isRunning
      ? isFocus && trimmedActivity
        ? trimmedActivity
        : PHASE_LABELS[timer.phase]
      : trimmedActivity || 'Pomodoro';

    return (
      <div className={styles.dock} data-running={isRunning} data-phase={timer.phase}>
        <button
          type="button"
          className={styles.pill}
          onClick={() => setWidgetOpen(true)}
          aria-expanded={false}
          aria-label="Открыть таймер Pomodoro">
          <span className={styles.dot} aria-hidden="true" />
          <span className={styles.pillTime}>{countdown}</span>
          <span className={styles.pillLabel} title={collapsedLabel}>
            {collapsedLabel}
          </span>
        </button>
        {isRunning ? (
          <button
            type="button"
            className={styles.quickAction}
            onClick={pause}
            aria-label="Пауза"
            title="Пауза">
            ❚❚
          </button>
        ) : (
          <button
            type="button"
            className={styles.quickAction}
            onClick={start}
            aria-label="Старт"
            title="Старт">
            ▶
          </button>
        )}
      </div>
    );
  }

  return (
    <aside
      className={styles.panel}
      data-running={isRunning}
      data-phase={timer.phase}
      aria-label="Таймер Pomodoro">
      <div className={styles.header}>
        <div className={styles.titleWrap}>
          <span className={styles.dot} aria-hidden="true" />
          <strong>Pomodoro</strong>
          <span className={styles.todayBadge}>Сегодня: {formatMinutesRu(todayFocusMinutes)}</span>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => (showSettings ? setShowSettings(false) : openSettings())}
            aria-label="Настройки таймера"
            aria-pressed={showSettings}
            title="Настройки">
            ⚙
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setWidgetOpen(false)}
            aria-label="Свернуть таймер"
            title="Свернуть">
            —
          </button>
        </div>
      </div>

      <div className={styles.phases} role="tablist" aria-label="Режим таймера">
        {PHASES.map(phase => (
          <button
            key={phase}
            type="button"
            role="tab"
            aria-selected={timer.phase === phase}
            className={styles.phaseBtn}
            onClick={() => switchPhase(phase)}>
            {phase === 'focus' ? 'Фокус' : phase === 'shortBreak' ? 'Перерыв' : 'Длинный'}
          </button>
        ))}
      </div>

      <div className={styles.clockWrap}>
        <div className={styles.clock} aria-live="off">
          {countdown}
        </div>
        <div className={styles.phaseHint}>
          {PHASE_LABELS[timer.phase]} · цикл {(timer.completedFocusCycles % settings.cyclesBeforeLongBreak) + (isFocus ? 1 : 0)}/
          {settings.cyclesBeforeLongBreak}
        </div>
        <div className={styles.progressTrack} aria-hidden="true">
          <div className={styles.progressFill} style={{width: `${progress}%`}} />
        </div>
      </div>

      <div className={styles.activityBox}>
        <label className={styles.activityLabel} htmlFor="pomodoro-activity-input">
          Задача / деятельность
        </label>
        <div className={styles.activityInputRow}>
          <input
            id="pomodoro-activity-input"
            type="text"
            maxLength={80}
            list="pomodoro-activity-suggestions"
            value={timer.activity}
            onChange={e => setActivity(e.target.value)}
            placeholder="Например: Программирование, Кандзи…"
            className={styles.activityInput}
          />
          {timer.activity && (
            <button
              type="button"
              className={styles.clearActivityBtn}
              onClick={() => setActivity('')}
              aria-label="Очистить задачу"
              title="Очистить">
              ✕
            </button>
          )}
        </div>
        <datalist id="pomodoro-activity-suggestions">
          {recentActivities.map(name => (
            <option key={name} value={name} />
          ))}
        </datalist>
        {recentActivities.length > 0 && (
          <div className={styles.activityChips} aria-label="Недавние задачи">
            {recentActivities.slice(0, 5).map(name => (
              <button
                key={name}
                type="button"
                className={styles.activityChip}
                aria-pressed={timer.activity.trim().toLocaleLowerCase('ru') === name.toLocaleLowerCase('ru')}
                onClick={() => setActivity(name)}>
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={styles.controls}>
        {isRunning ? (
          <button type="button" className={styles.primaryBtn} onClick={pause}>
            Пауза
          </button>
        ) : (
          <button type="button" className={styles.primaryBtn} onClick={start}>
            {timer.status === 'paused' ? 'Продолжить' : 'Старт'}
          </button>
        )}
        <button type="button" className={styles.secondaryBtn} onClick={reset}>
          Сброс
        </button>
      </div>

      {showSettings && (
        <form className={styles.settings} onSubmit={handleSaveSettings}>
          <div className={styles.settingsGrid}>
            <label>
              Фокус (мин)
              <input
                type="number"
                min={1}
                max={180}
                value={focusDraft}
                onChange={e => setFocusDraft(e.target.value)}
              />
            </label>
            <label>
              Перерыв (мин)
              <input
                type="number"
                min={1}
                max={60}
                value={shortDraft}
                onChange={e => setShortDraft(e.target.value)}
              />
            </label>
            <label>
              Длинный (мин)
              <input
                type="number"
                min={1}
                max={90}
                value={longDraft}
                onChange={e => setLongDraft(e.target.value)}
              />
            </label>
            <label>
              Циклов до длинного
              <input
                type="number"
                min={1}
                max={12}
                value={cyclesDraft}
                onChange={e => setCyclesDraft(e.target.value)}
              />
            </label>
          </div>
          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={e =>
                updateSettings({
                  ...settings,
                  soundEnabled: e.target.checked,
                })
              }
            />
            Звуковой сигнал по окончании
          </label>
          <div className={styles.settingsActions}>
            <button type="submit" className={styles.primaryBtn}>
              Сохранить
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => setShowSettings(false)}>
              Отмена
            </button>
          </div>
        </form>
      )}

      <div className={styles.footer}>
        <Link to="/pomodoro/stats/" className={styles.statsLink}>
          Статистика фокуса →
        </Link>
        <Link
          to="/pomodoro/stats/"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.newTabLink}
          title="Открыть статистику в новой вкладке">
          ↗
        </Link>
      </div>
    </aside>
  );
}
