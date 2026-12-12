import type {
  FocusSegment,
  PomodoroSettings,
  PomodoroSyncConfig,
  PomodoroTimerState,
} from './types';

export const STORAGE_KEYS = {
  history: 'agg.pomodoro.history.v1',
  timer: 'agg.pomodoro.timer.v1',
  settings: 'agg.pomodoro.settings.v1',
  widgetOpen: 'agg.pomodoro.widgetOpen.v1',
  syncConfig: 'agg.pomodoro.sync.v1',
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

export function sanitizeSegment(item: unknown): FocusSegment | null {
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
  const updatedAt =
    typeof candidate.updatedAt === 'number' &&
    Number.isFinite(candidate.updatedAt) &&
    candidate.updatedAt > 0
      ? Math.round(candidate.updatedAt)
      : Math.round(candidate.endedAt);
  const deletedAt =
    typeof candidate.deletedAt === 'number' &&
    Number.isFinite(candidate.deletedAt) &&
    candidate.deletedAt > 0
      ? Math.round(candidate.deletedAt)
      : undefined;

  const clean: FocusSegment = {
    id: candidate.id,
    startedAt: Math.round(candidate.startedAt),
    endedAt: Math.round(candidate.endedAt),
    updatedAt,
  };
  if (activity) clean.activity = activity;
  if (deletedAt !== undefined) clean.deletedAt = deletedAt;
  return clean;
}

export function filterActiveSegments(segments: FocusSegment[]): FocusSegment[] {
  return segments.filter(seg => !seg.deletedAt);
}

/**
 * Loads all stored segments including soft-deleted tombstones (needed for cloud sync).
 */
export function loadHistoryRaw(): FocusSegment[] {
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

/**
 * Loads only active (non-deleted) focus segments for UI and analytics.
 */
export function loadHistory(): FocusSegment[] {
  return filterActiveSegments(loadHistoryRaw());
}

export function saveHistoryRaw(segments: FocusSegment[]): void {
  if (!isBrowser()) return;
  try {
    const sorted = [...segments].sort((a, b) => a.startedAt - b.startedAt);
    window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(sorted));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function saveHistory(segments: FocusSegment[]): void {
  saveHistoryRaw(segments);
}

/**
 * Appends a focus segment if valid and not already stored (deduplicates by ID
 * so multiple open tabs never double-record the same completed timer).
 * Returns whether a new segment was actually added and the updated active history.
 */
export function appendFocusSegment(segment: FocusSegment): {
  added: boolean;
  segment: FocusSegment | null;
  history: FocusSegment[];
} {
  const currentRaw = loadHistoryRaw();
  if (segment.endedAt - segment.startedAt < MIN_SEGMENT_MS) {
    return {added: false, segment: null, history: filterActiveSegments(currentRaw)};
  }
  if (currentRaw.some(item => item.id === segment.id)) {
    return {added: false, segment: null, history: filterActiveSegments(currentRaw)};
  }
  const activity = normalizeActivityName(segment.activity);
  const now = Date.now();
  const cleanSegment: FocusSegment = {
    id: segment.id,
    startedAt: Math.round(segment.startedAt),
    endedAt: Math.round(segment.endedAt),
    updatedAt: segment.updatedAt ?? now,
    ...(activity ? {activity} : {}),
  };
  const nextRaw = [...currentRaw, cleanSegment].sort((a, b) => a.startedAt - b.startedAt);
  saveHistoryRaw(nextRaw);
  return {added: true, segment: cleanSegment, history: filterActiveSegments(nextRaw)};
}

export function updateFocusSegmentActivity(
  id: string,
  rawActivity: string,
): {updated: FocusSegment | null; history: FocusSegment[]} {
  const currentRaw = loadHistoryRaw();
  const activity = normalizeActivityName(rawActivity);
  const now = Date.now();
  let updatedItem: FocusSegment | null = null;

  const nextRaw = currentRaw.map(item => {
    if (item.id !== id) return item;
    const {activity: _removed, ...rest} = item;
    const nextItem: FocusSegment = activity
      ? {...rest, activity, updatedAt: now}
      : {...rest, updatedAt: now};
    updatedItem = nextItem;
    return nextItem;
  });

  saveHistoryRaw(nextRaw);
  return {updated: updatedItem, history: filterActiveSegments(nextRaw)};
}

/**
 * Soft-deletes a segment by setting deletedAt + updatedAt so cloud sync propagates the deletion.
 */
export function deleteFocusSegment(id: string): {
  deleted: FocusSegment | null;
  history: FocusSegment[];
} {
  const currentRaw = loadHistoryRaw();
  const now = Date.now();
  let deletedItem: FocusSegment | null = null;

  const nextRaw = currentRaw.map(item => {
    if (item.id !== id) return item;
    const nextItem: FocusSegment = {...item, deletedAt: now, updatedAt: now};
    deletedItem = nextItem;
    return nextItem;
  });

  saveHistoryRaw(nextRaw);
  return {deleted: deletedItem, history: filterActiveSegments(nextRaw)};
}

/**
 * Soft-deletes all active segments (if keepTombstones is true) or wipes storage completely.
 */
export function clearHistory(keepTombstones = false): FocusSegment[] {
  if (!isBrowser()) return [];
  if (!keepTombstones) {
    saveHistoryRaw([]);
    return [];
  }
  const now = Date.now();
  const currentRaw = loadHistoryRaw();
  const tombstoned = currentRaw.map(item =>
    item.deletedAt ? item : {...item, deletedAt: now, updatedAt: now},
  );
  saveHistoryRaw(tombstoned);
  return tombstoned;
}

/**
 * Merges remote segments from Cloudflare D1 with local segments using last-write-wins by updatedAt.
 */
export function mergeRemoteSegments(remoteSegments: FocusSegment[]): {
  mergedRaw: FocusSegment[];
  history: FocusSegment[];
} {
  const localRaw = loadHistoryRaw();
  const byId = new Map<string, FocusSegment>();

  for (const item of localRaw) {
    byId.set(item.id, item);
  }

  for (const rawRemote of remoteSegments) {
    const remote = sanitizeSegment(rawRemote);
    if (!remote) continue;
    const existing = byId.get(remote.id);
    if (!existing) {
      byId.set(remote.id, remote);
      continue;
    }
    const existingUpdated = existing.updatedAt ?? existing.endedAt;
    const remoteUpdated = remote.updatedAt ?? remote.endedAt;
    if (remoteUpdated >= existingUpdated) {
      byId.set(remote.id, remote);
    }
  }

  const mergedRaw = [...byId.values()].sort((a, b) => a.startedAt - b.startedAt);
  saveHistoryRaw(mergedRaw);
  return {mergedRaw, history: filterActiveSegments(mergedRaw)};
}

export function mergeImportedSegments(rawJson: string): {
  importedCount: number;
  addedSegments: FocusSegment[];
  history: FocusSegment[];
} {
  const parsed: unknown = JSON.parse(rawJson);
  const list = Array.isArray(parsed)
    ? parsed
    : parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as {segments?: unknown}).segments)
      ? (parsed as {segments: unknown[]}).segments
      : null;

  if (!list) {
    throw new Error('Ожидался JSON-массив отрезков фокуса или объект с полем segments.');
  }

  const now = Date.now();
  const valid = list
    .map(sanitizeSegment)
    .filter(
      (s): s is FocusSegment =>
        s !== null && !s.deletedAt && s.endedAt - s.startedAt >= MIN_SEGMENT_MS,
    );
  const existingRaw = loadHistoryRaw();
  const existingActive = filterActiveSegments(existingRaw);
  const seenIds = new Set(existingRaw.map(item => item.id));
  const seenRanges = new Set(existingActive.map(item => `${item.startedAt}:${item.endedAt}`));

  const toAdd: FocusSegment[] = [];
  for (const item of valid) {
    const rangeKey = `${item.startedAt}:${item.endedAt}`;
    if (seenIds.has(item.id) || seenRanges.has(rangeKey)) continue;
    seenIds.add(item.id);
    seenRanges.add(rangeKey);
    toAdd.push({...item, updatedAt: item.updatedAt ?? now});
  }

  const nextRaw = [...existingRaw, ...toAdd].sort((a, b) => a.startedAt - b.startedAt);
  saveHistoryRaw(nextRaw);
  return {
    importedCount: toAdd.length,
    addedSegments: toAdd,
    history: filterActiveSegments(nextRaw),
  };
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
    const updatedAt =
      typeof parsed.updatedAt === 'number' &&
      Number.isFinite(parsed.updatedAt) &&
      parsed.updatedAt > 0
        ? Math.round(parsed.updatedAt)
        : undefined;
    return {
      focusMinutes: clampInt(parsed.focusMinutes, 1, 180, DEFAULT_SETTINGS.focusMinutes),
      shortBreakMinutes: clampInt(
        parsed.shortBreakMinutes,
        1,
        60,
        DEFAULT_SETTINGS.shortBreakMinutes,
      ),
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
      ...(updatedAt !== undefined ? {updatedAt} : {}),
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
      typeof parsed.remainingMs === 'number' &&
      Number.isFinite(parsed.remainingMs) &&
      parsed.remainingMs >= 0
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
        typeof parsed.activeSegmentStartedAt === 'number' &&
        Number.isFinite(parsed.activeSegmentStartedAt)
          ? parsed.activeSegmentStartedAt
          : null,
      activity: normalizeActivityName(parsed.activity),
      completedFocusCycles:
        typeof parsed.completedFocusCycles === 'number' &&
        Number.isFinite(parsed.completedFocusCycles)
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

export function normalizeSyncEndpoint(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function loadSyncConfig(): PomodoroSyncConfig | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.syncConfig);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PomodoroSyncConfig>;
    const endpoint = typeof parsed.endpoint === 'string' ? normalizeSyncEndpoint(parsed.endpoint) : '';
    const token = typeof parsed.token === 'string' ? parsed.token.trim() : '';
    if (!endpoint || !token) return null;
    return {endpoint, token};
  } catch {
    return null;
  }
}

export function saveSyncConfig(config: PomodoroSyncConfig | null): void {
  if (!isBrowser()) return;
  try {
    if (!config) {
      window.localStorage.removeItem(STORAGE_KEYS.syncConfig);
      return;
    }
    const clean: PomodoroSyncConfig = {
      endpoint: normalizeSyncEndpoint(config.endpoint),
      token: config.token.trim(),
    };
    window.localStorage.setItem(STORAGE_KEYS.syncConfig, JSON.stringify(clean));
  } catch {
    // Ignore storage errors
  }
}
