import type {FocusSegment, PomodoroSettings, PomodoroTimerState} from './types';

export const STORAGE_KEYS = {
  history: 'agg.pomodoro.history.v1',
  timer: 'agg.pomodoro.timer.v1',
  settings: 'agg.pomodoro.settings.v1',
  widgetOpen: 'agg.pomodoro.widgetOpen.v1',
} as const;

export const MIN_SEGMENT_MS = 1000;

export const DEFAULT_SETTINGS: PomodoroSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  cyclesBeforeLongBreak: 4,
  soundEnabled: true,
};

export function getPhaseDurationMs(
  phase: PomodoroTimerState['phase'],
  settings: PomodoroSettings,
): number {
  switch (phase) {
    case 'focus':
      return settings.focusMinutes * 60_000;
    case 'shortBreak':
      return settings.shortBreakMinutes * 60_000;
    case 'longBreak':
      return settings.longBreakMinutes * 60_000;
  }
}

export const MAX_ACTIVITY_LENGTH = 80;

export function normalizeActivityName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_ACTIVITY_LENGTH);
}

export function createInitialTimerState(
  settings: PomodoroSettings = DEFAULT_SETTINGS,
): PomodoroTimerState {
  return {
    phase: 'focus',
    status: 'idle',
    remainingMs: getPhaseDurationMs('focus', settings),
    endsAt: null,
    activeSegmentId: null,
    activeSegmentStartedAt: null,
    activity: '',
    completedFocusCycles: 0,
  };
}

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function generateSegmentId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `seg-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function sanitizeSegment(item: unknown): FocusSegment | null {
  if (!item || typeof item !== 'object') return null;
  const candidate = item as Record<string, unknown>;
  if (
    typeof candidate.id !== 'string' ||
    candidate.id.length === 0 ||
    typeof candidate.startedAt !== 'number' ||
    !Number.isFinite(candidate.startedAt) ||
    typeof candidate.endedAt !== 'number' ||
    !Number.isFinite(candidate.endedAt) ||
    candidate.endedAt <= candidate.startedAt
  ) {
    return null;
  }
  const activity = normalizeActivityName(candidate.activity);
  return activity
    ? {
        id: candidate.id,
        startedAt: candidate.startedAt,
        endedAt: candidate.endedAt,
        activity,
      }
    : {
        id: candidate.id,
        startedAt: candidate.startedAt,
        endedAt: candidate.endedAt,
      };
}

export function loadHistory(): FocusSegment[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.history);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitizeSegment)
      .filter((item): item is FocusSegment => item !== null)
      .sort((a, b) => a.startedAt - b.startedAt);
  } catch {
    return [];
  }
}

export function saveHistory(segments: FocusSegment[]): void {
  if (!isBrowser()) return;
  try {
    const sorted = [...segments].sort((a, b) => a.startedAt - b.startedAt);
    window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(sorted));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

/**
 * Appends a focus segment if valid and not already stored (deduplicates by ID
 * so multiple open tabs never double-record the same completed timer).
 * Returns whether a new segment was actually added and the updated history.
 */
export function appendFocusSegment(segment: FocusSegment): {
  added: boolean;
  history: FocusSegment[];
} {
  const current = loadHistory();
  if (segment.endedAt - segment.startedAt < MIN_SEGMENT_MS) {
    return {added: false, history: current};
  }
  if (current.some(item => item.id === segment.id)) {
    return {added: false, history: current};
  }
  const activity = normalizeActivityName(segment.activity);
  const cleanSegment: FocusSegment = activity
    ? {
        id: segment.id,
        startedAt: segment.startedAt,
        endedAt: segment.endedAt,
        activity,
      }
    : {
        id: segment.id,
        startedAt: segment.startedAt,
        endedAt: segment.endedAt,
      };
  const next = [...current, cleanSegment].sort((a, b) => a.startedAt - b.startedAt);
  saveHistory(next);
  return {added: true, history: next};
}

export function updateFocusSegmentActivity(id: string, rawActivity: string): FocusSegment[] {
  const current = loadHistory();
  const activity = normalizeActivityName(rawActivity);
  const next = current.map(item => {
    if (item.id !== id) return item;
    if (activity) {
      return {...item, activity};
    }
    const {activity: _removed, ...rest} = item;
    return rest;
  });
  saveHistory(next);
  return next;
}

export function deleteFocusSegment(id: string): FocusSegment[] {
  const current = loadHistory();
  const next = current.filter(item => item.id !== id);
  saveHistory(next);
  return next;
}

export function clearHistory(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify([]));
  } catch {
    // Ignore storage errors
  }
}

export function mergeImportedSegments(rawJson: string): {
  importedCount: number;
  history: FocusSegment[];
} {
  const parsed: unknown = JSON.parse(rawJson);
  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as {segments?: unknown}).segments)
      ? (parsed as {segments: unknown[]}).segments
      : null;

  if (!list) {
    throw new Error('Ожидался JSON-массив отрезков фокуса или объект с полем segments.');
  }

  const valid = list
    .map(sanitizeSegment)
    .filter((s): s is FocusSegment => s !== null && s.endedAt - s.startedAt >= MIN_SEGMENT_MS);
  const existing = loadHistory();
  const seenIds = new Set(existing.map(item => item.id));
  const seenRanges = new Set(existing.map(item => `${item.startedAt}:${item.endedAt}`));

  const toAdd: FocusSegment[] = [];
  for (const item of valid) {
    const rangeKey = `${item.startedAt}:${item.endedAt}`;
    if (seenIds.has(item.id) || seenRanges.has(rangeKey)) continue;
    seenIds.add(item.id);
    seenRanges.add(rangeKey);
    toAdd.push(item);
  }

  const next = [...existing, ...toAdd].sort((a, b) => a.startedAt - b.startedAt);
  saveHistory(next);
  return {importedCount: toAdd.length, history: next};
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function loadSettings(): PomodoroSettings {
  if (!isBrowser()) return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PomodoroSettings>;
    return {
      focusMinutes: clampInt(parsed.focusMinutes, 1, 180, DEFAULT_SETTINGS.focusMinutes),
      shortBreakMinutes: clampInt(parsed.shortBreakMinutes, 1, 60, DEFAULT_SETTINGS.shortBreakMinutes),
      longBreakMinutes: clampInt(parsed.longBreakMinutes, 1, 90, DEFAULT_SETTINGS.longBreakMinutes),
      cyclesBeforeLongBreak: clampInt(
        parsed.cyclesBeforeLongBreak,
        1,
        12,
        DEFAULT_SETTINGS.cyclesBeforeLongBreak,
      ),
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_SETTINGS.soundEnabled,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: PomodoroSettings): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function loadTimerState(settings: PomodoroSettings): PomodoroTimerState {
  if (!isBrowser()) return createInitialTimerState(settings);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.timer);
    if (!raw) return createInitialTimerState(settings);
    const parsed = JSON.parse(raw) as Partial<PomodoroTimerState>;
    const phase =
      parsed.phase === 'focus' || parsed.phase === 'shortBreak' || parsed.phase === 'longBreak'
        ? parsed.phase
        : 'focus';
    const status =
      parsed.status === 'idle' || parsed.status === 'running' || parsed.status === 'paused'
        ? parsed.status
        : 'idle';
    const remainingMs =
      typeof parsed.remainingMs === 'number' && Number.isFinite(parsed.remainingMs) && parsed.remainingMs >= 0
        ? parsed.remainingMs
        : getPhaseDurationMs(phase, settings);
    const endsAt =
      status === 'running' && typeof parsed.endsAt === 'number' && Number.isFinite(parsed.endsAt)
        ? parsed.endsAt
        : null;

    return {
      phase,
      status: status === 'running' && endsAt === null ? 'paused' : status,
      remainingMs,
      endsAt,
      activeSegmentId: typeof parsed.activeSegmentId === 'string' ? parsed.activeSegmentId : null,
      activeSegmentStartedAt:
        typeof parsed.activeSegmentStartedAt === 'number' && Number.isFinite(parsed.activeSegmentStartedAt)
          ? parsed.activeSegmentStartedAt
          : null,
      activity: normalizeActivityName(parsed.activity),
      completedFocusCycles:
        typeof parsed.completedFocusCycles === 'number' && Number.isFinite(parsed.completedFocusCycles)
          ? Math.max(0, Math.floor(parsed.completedFocusCycles))
          : 0,
    };
  } catch {
    return createInitialTimerState(settings);
  }
}

export function saveTimerState(state: PomodoroTimerState): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.timer, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function loadWidgetOpen(): boolean {
  if (!isBrowser()) return false;
  try {
    return window.localStorage.getItem(STORAGE_KEYS.widgetOpen) === 'true';
  } catch {
    return false;
  }
}

export function saveWidgetOpen(open: boolean): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.widgetOpen, open ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}
