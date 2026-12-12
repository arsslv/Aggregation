export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';

export interface FocusSegment {
  /** Unique ID used to deduplicate across browser tabs */
  id: string;
  /** Unix timestamp (ms) when actual focus started */
  startedAt: number;
  /** Unix timestamp (ms) when actual focus ended (pause, finish, reset, or switch) */
  endedAt: number;
  /** Optional activity / task name for this focus segment */
  activity?: string;
}

export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  cyclesBeforeLongBreak: number;
  soundEnabled: boolean;
}

export interface PomodoroTimerState {
  phase: PomodoroPhase;
  status: 'idle' | 'running' | 'paused';
  /** Remaining time in ms when idle or paused */
  remainingMs: number;
  /** Target end timestamp (ms) when status === 'running' */
  endsAt: number | null;
  /** Active focus segment metadata when status === 'running' && phase === 'focus' */
  activeSegmentId: string | null;
  activeSegmentStartedAt: number | null;
  /** Current activity / task label attached to running/upcoming focus segments */
  activity: string;
  /** Completed focus intervals in current cycle */
  completedFocusCycles: number;
}

export type StatsPeriod = '7d' | '14d' | '30d' | '90d' | 'all';

export interface HourlySlice {
  /** Local date key in YYYY-MM-DD format */
  dateKey: string;
  /** Local hour 0..23 */
  hour: number;
  /** Duration within this hour in milliseconds */
  durationMs: number;
}

export interface DailyStat {
  dateKey: string;
  shortLabel: string;
  fullLabel: string;
  totalMinutes: number;
  totalHours: number;
}

export interface HourlyAverageStat {
  hour: number;
  label: string;
  avgMinutes: number;
  avgActiveDaysMinutes: number;
  totalMinutes: number;
}

export interface HeatmapRow {
  dateKey: string;
  label: string;
  fullLabel: string;
  totalMinutes: number;
  /** Minutes focused in each hour 0..23 */
  hours: number[];
}

export interface ActivityStat {
  /** Normalized key ('' for untagged segments) */
  key: string;
  /** Display label (e.g. 'Кандзи' or 'Без названия') */
  label: string;
  totalMinutes: number;
  totalHours: number;
  sharePercent: number;
  segmentsCount: number;
}

export interface PomodoroSummary {
  totalMinutes: number;
  periodDays: number;
  activeDays: number;
  avgMinutesPerDay: number;
  avgMinutesPerActiveDay: number;
  segmentsCount: number;
  peakHour: number | null;
  peakHourAvgMinutes: number;
  bestDayPart: {
    label: string;
    range: string;
    minutes: number;
    sharePercent: number;
  } | null;
  topActivity: {
    label: string;
    totalMinutes: number;
    sharePercent: number;
  } | null;
}

export interface PomodoroAnalytics {
  daily: DailyStat[];
  hourlyAverage: HourlyAverageStat[];
  heatmap: HeatmapRow[];
  activities: ActivityStat[];
  summary: PomodoroSummary;
  maxCellMinutes: number;
}
