import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  STORAGE_KEYS,
  DEFAULT_SETTINGS,
  appendFocusSegment,
  clearHistory as clearStoredHistory,
  createInitialTimerState,
  deleteFocusSegment,
  generateSegmentId,
  getPhaseDurationMs,
  loadHistory,
  loadHistoryRaw,
  loadSettings,
  loadSyncConfig,
  loadTimerState,
  loadWidgetOpen,
  mergeImportedSegments,
  mergeRemoteSegments,
  normalizeActivityName,
  normalizeSyncEndpoint,
  saveSettings,
  saveSyncConfig,
  saveTimerState,
  saveWidgetOpen,
  updateFocusSegmentActivity,
} from '@site/src/lib/pomodoro/storage';
import {syncWithCloud} from '@site/src/lib/pomodoro/sync';
import {
  formatCountdown,
  getDistinctActivities,
  splitSegmentByHour,
  toLocalDateKey,
} from '@site/src/lib/pomodoro/analytics';
import type {
  FocusSegment,
  PomodoroPhase,
  PomodoroSettings,
  PomodoroSyncConfig,
  PomodoroSyncState,
  PomodoroTimerState,
} from '@site/src/lib/pomodoro/types';

export const PHASE_LABELS: Record<PomodoroPhase, string> = {
  focus: 'Фокус',
  shortBreak: 'Короткий перерыв',
  longBreak: 'Длинный перерыв',
};

interface PomodoroContextValue {
  hydrated: boolean;
  timer: PomodoroTimerState;
  settings: PomodoroSettings;
  history: FocusSegment[];
  recentActivities: string[];
  remainingMs: number;
  todayFocusMinutes: number;
  widgetOpen: boolean;
  syncConfig: PomodoroSyncConfig | null;
  syncState: PomodoroSyncState;
  setWidgetOpen: (open: boolean) => void;
  setActivity: (activity: string) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  switchPhase: (phase: PomodoroPhase) => void;
  updateSettings: (next: PomodoroSettings) => void;
  updateSegmentActivity: (id: string, activity: string) => void;
  removeSegment: (id: string) => void;
  clearHistory: () => void;
  importHistoryJson: (rawJson: string) => number;
  connectCloudSync: (config: PomodoroSyncConfig) => Promise<void>;
  disconnectCloudSync: () => void;
  syncNow: () => Promise<boolean>;
}

const PomodoroContext = createContext<PomodoroContextValue | null>(null);

function playCompletionTone(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.38);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1000);
  } catch {
    // Browser autoplay policy or audio unavailable
  }
}

function nextPhaseAfterCompletion(
  state: PomodoroTimerState,
  settings: PomodoroSettings,
): {phase: PomodoroPhase; completedFocusCycles: number} {
  if (state.phase === 'focus') {
    const completed = state.completedFocusCycles + 1;
    const isLongBreak = completed % settings.cyclesBeforeLongBreak === 0;
    return {
      phase: isLongBreak ? 'longBreak' : 'shortBreak',
      completedFocusCycles: completed,
    };
  }
  return {
    phase: 'focus',
    completedFocusCycles: state.completedFocusCycles,
  };
}

export function PomodoroProvider({children}: {children: ReactNode}) {
  const [hydrated, setHydrated] = useState(false);
  const [settings, setSettings] = useState<PomodoroSettings>(DEFAULT_SETTINGS);
  const [timer, setTimer] = useState<PomodoroTimerState>(() =>
    createInitialTimerState(DEFAULT_SETTINGS),
  );
  const [history, setHistory] = useState<FocusSegment[]>([]);
  const [widgetOpen, setWidgetOpenState] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [syncConfig, setSyncConfig] = useState<PomodoroSyncConfig | null>(null);
  const [syncState, setSyncState] = useState<PomodoroSyncState>({
    enabled: false,
    status: 'disabled',
    lastSyncedAt: null,
    error: null,
  });

  const timerRef = useRef(timer);
  const settingsRef = useRef(settings);
  const syncConfigRef = useRef(syncConfig);
  const syncInFlightRef = useRef(false);
  const syncPendingRef = useRef(false);

  timerRef.current = timer;
  settingsRef.current = settings;
  syncConfigRef.current = syncConfig;

  const applyRemoteSettings = useCallback((remote: PomodoroSettings | null) => {
    if (!remote) return;
    const local = loadSettings();
    const localUpdated = local.updatedAt ?? 0;
    const remoteUpdated = remote.updatedAt ?? 0;
    if (remoteUpdated > localUpdated) {
      saveSettings(remote);
      setSettings(remote);
      const current = timerRef.current;
      if (current.status === 'idle') {
        const updatedTimer: PomodoroTimerState = {
          ...current,
          remainingMs: getPhaseDurationMs(current.phase, remote),
        };
        setTimer(updatedTimer);
        saveTimerState(updatedTimer);
      }
    }
  }, []);

  const performSync = useCallback(
    async (
      overrideConfig?: PomodoroSyncConfig | null,
      options?: {segments?: FocusSegment[]; settings?: PomodoroSettings | null},
    ): Promise<boolean> => {
      const cfg = overrideConfig ?? syncConfigRef.current;
      if (!cfg) return false;

      // Coalesce concurrent requests into a single follow-up full sync
      if (syncInFlightRef.current) {
        syncPendingRef.current = true;
        return false;
      }

      syncInFlightRef.current = true;
      setSyncState(prev => ({
        ...prev,
        enabled: true,
        status: 'syncing',
        error: null,
      }));

      try {
        const segmentsToSend = options?.segments ?? loadHistoryRaw();
        const localSettings = options?.settings !== undefined ? options.settings : loadSettings();
        const settingsPayload =
          localSettings && localSettings.updatedAt ? localSettings : null;

        const remote = await syncWithCloud(cfg, {
          segments: segmentsToSend,
          settings: settingsPayload,
        });

        const {history: mergedActive} = mergeRemoteSegments(remote.segments);
        setHistory(mergedActive);
        applyRemoteSettings(remote.settings);

        setSyncState({
          enabled: true,
          status: 'synced',
          lastSyncedAt: Date.now(),
          error: null,
        });
        return true;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Не удалось синхронизироваться с облаком.';
        setSyncState(prev => ({
          ...prev,
          enabled: true,
          status: 'error',
          error: message,
        }));
        return false;
      } finally {
        syncInFlightRef.current = false;
        if (syncPendingRef.current) {
          syncPendingRef.current = false;
          void performSync();
        }
      }
    },
    [applyRemoteSettings],
  );

  const commitActiveSegment = useCallback(
    (state: PomodoroTimerState, endedAt: number): boolean => {
      if (
        state.phase !== 'focus' ||
        state.status !== 'running' ||
        !state.activeSegmentId ||
        state.activeSegmentStartedAt === null
      ) {
        return false;
      }
      const boundedEnd =
        state.endsAt !== null ? Math.min(endedAt, state.endsAt) : endedAt;
      const cleanActivity = normalizeActivityName(state.activity);
      const {added, segment, history: updated} = appendFocusSegment({
        id: state.activeSegmentId,
        startedAt: state.activeSegmentStartedAt,
        endedAt: boundedEnd,
        ...(cleanActivity ? {activity: cleanActivity} : {}),
      });
      setHistory(updated);
      if (added && segment && syncConfigRef.current) {
        void performSync(undefined, {segments: [segment], settings: null});
      }
      return added;
    },
    [performSync],
  );

  const finalizeIfFinished = useCallback(
    (
      state: PomodoroTimerState,
      currentSettings: PomodoroSettings,
      now: number,
      allowSound: boolean,
    ) => {
      if (state.status !== 'running' || state.endsAt === null || state.endsAt > now) {
        return state;
      }

      const added = commitActiveSegment(state, state.endsAt);
      const {phase: nextPhase, completedFocusCycles} = nextPhaseAfterCompletion(
        state,
        currentSettings,
      );
      const nextState: PomodoroTimerState = {
        phase: nextPhase,
        status: 'idle',
        remainingMs: getPhaseDurationMs(nextPhase, currentSettings),
        endsAt: null,
        activeSegmentId: null,
        activeSegmentStartedAt: null,
        activity: state.activity,
        completedFocusCycles,
      };
      saveTimerState(nextState);
      if (allowSound && currentSettings.soundEnabled && (added || state.phase !== 'focus')) {
        playCompletionTone();
      }
      return nextState;
    },
    [commitActiveSegment],
  );

  // Client-only hydration from localStorage + initial cloud sync if configured
  useEffect(() => {
    const loadedSettings = loadSettings();
    const loadedHistory = loadHistory();
    const loadedWidgetOpen = loadWidgetOpen();
    const loadedTimer = loadTimerState(loadedSettings);
    const loadedSync = loadSyncConfig();
    const now = Date.now();

    setSettings(loadedSettings);
    setHistory(loadedHistory);
    setWidgetOpenState(loadedWidgetOpen);
    setSyncConfig(loadedSync);
    syncConfigRef.current = loadedSync;

    if (loadedSync) {
      setSyncState({
        enabled: true,
        status: 'idle',
        lastSyncedAt: null,
        error: null,
      });
    }

    const resolvedTimer = finalizeIfFinished(loadedTimer, loadedSettings, now, false);
    setTimer(resolvedTimer);
    setNowMs(now);
    setHydrated(true);

    if (loadedSync) {
      void performSync(loadedSync);
    }
  }, [finalizeIfFinished, performSync]);

  // Synchronize across browser tabs via storage event
  useEffect(() => {
    if (!hydrated) return;

    function handleStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEYS.history) {
        setHistory(loadHistory());
      } else if (event.key === STORAGE_KEYS.settings) {
        setSettings(loadSettings());
      } else if (event.key === STORAGE_KEYS.timer) {
        const nextSettings = loadSettings();
        setTimer(loadTimerState(nextSettings));
        setNowMs(Date.now());
      } else if (event.key === STORAGE_KEYS.syncConfig) {
        const nextSync = loadSyncConfig();
        setSyncConfig(nextSync);
        syncConfigRef.current = nextSync;
        if (!nextSync) {
          setSyncState({
            enabled: false,
            status: 'disabled',
            lastSyncedAt: null,
            error: null,
          });
        }
      }
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [hydrated]);

  // Refresh from cloud when browser comes back online or tab regains focus after inactivity
  useEffect(() => {
    if (!hydrated || !syncConfig) return;

    let lastVisibilitySync = Date.now();
    const handleOnline = () => {
      void performSync();
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastVisibilitySync > 60_000) {
        lastVisibilitySync = Date.now();
        void performSync();
      }
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [hydrated, syncConfig, performSync]);

  // Accurate tick based on endsAt - Date.now(), also reconciles immediately when tab becomes visible
  useEffect(() => {
    if (!hydrated || timer.status !== 'running' || timer.endsAt === null) {
      return;
    }

    const tick = () => {
      const now = Date.now();
      setNowMs(now);
      const current = timerRef.current;
      if (current.status === 'running' && current.endsAt !== null && current.endsAt <= now) {
        const next = finalizeIfFinished(current, settingsRef.current, now, true);
        setTimer(next);
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 250);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        tick();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [hydrated, timer.status, timer.endsAt, finalizeIfFinished]);

  const remainingMs = useMemo(() => {
    if (timer.status === 'running' && timer.endsAt !== null) {
      return Math.max(0, timer.endsAt - nowMs);
    }
    return timer.remainingMs;
  }, [timer.status, timer.endsAt, timer.remainingMs, nowMs]);

  // Reflect active countdown in document.title while running
  const baseTitleRef = useRef<string | null>(null);
  useEffect(() => {
    if (!hydrated || typeof document === 'undefined') return;

    const cleanCurrentTitle = document.title.replace(/^\d{2}:\d{2}\s·\s[^|]+\|\s/, '');
    if (timer.status === 'running') {
      baseTitleRef.current = cleanCurrentTitle;
      const label = timer.phase === 'focus' ? 'Фокус' : 'Перерыв';
      document.title = `${formatCountdown(remainingMs)} · ${label} | ${cleanCurrentTitle}`;
    } else if (baseTitleRef.current !== null && document.title !== cleanCurrentTitle) {
      document.title = cleanCurrentTitle;
      baseTitleRef.current = null;
    }
  }, [hydrated, timer.status, timer.phase, remainingMs]);

  const setWidgetOpen = useCallback((open: boolean) => {
    setWidgetOpenState(open);
    saveWidgetOpen(open);
  }, []);

  const setActivity = useCallback((rawActivity: string) => {
    const clean = rawActivity.slice(0, 80);
    setTimer(prev => {
      if (prev.activity === clean) return prev;
      const next: PomodoroTimerState = {...prev, activity: clean};
      saveTimerState(next);
      return next;
    });
  }, []);

  const start = useCallback(() => {
    const now = Date.now();
    const current = timerRef.current;
    if (current.status === 'running') return;

    const duration =
      current.remainingMs > 0
        ? current.remainingMs
        : getPhaseDurationMs(current.phase, settingsRef.current);

    const next: PomodoroTimerState = {
      ...current,
      status: 'running',
      remainingMs: duration,
      endsAt: now + duration,
      activeSegmentId: current.phase === 'focus' ? generateSegmentId() : null,
      activeSegmentStartedAt: current.phase === 'focus' ? now : null,
    };

    setNowMs(now);
    setTimer(next);
    saveTimerState(next);
  }, []);

  const pause = useCallback(() => {
    const now = Date.now();
    const current = timerRef.current;
    if (current.status !== 'running') return;

    // End the current focus segment immediately so pause time is never counted
    commitActiveSegment(current, now);

    const left = current.endsAt !== null ? Math.max(0, current.endsAt - now) : current.remainingMs;
    const next: PomodoroTimerState = {
      ...current,
      status: 'paused',
      remainingMs: left,
      endsAt: null,
      activeSegmentId: null,
      activeSegmentStartedAt: null,
    };

    setNowMs(now);
    setTimer(next);
    saveTimerState(next);
  }, [commitActiveSegment]);

  const reset = useCallback(() => {
    const now = Date.now();
    const current = timerRef.current;
    if (current.status === 'running') {
      commitActiveSegment(current, now);
    }

    const next: PomodoroTimerState = {
      ...current,
      status: 'idle',
      remainingMs: getPhaseDurationMs(current.phase, settingsRef.current),
      endsAt: null,
      activeSegmentId: null,
      activeSegmentStartedAt: null,
    };

    setNowMs(now);
    setTimer(next);
    saveTimerState(next);
  }, [commitActiveSegment]);

  const switchPhase = useCallback(
    (phase: PomodoroPhase) => {
      const now = Date.now();
      const current = timerRef.current;
      if (current.status === 'running') {
        commitActiveSegment(current, now);
      }

      const next: PomodoroTimerState = {
        ...current,
        phase,
        status: 'idle',
        remainingMs: getPhaseDurationMs(phase, settingsRef.current),
        endsAt: null,
        activeSegmentId: null,
        activeSegmentStartedAt: null,
      };

      setNowMs(now);
      setTimer(next);
      saveTimerState(next);
    },
    [commitActiveSegment],
  );

  const updateSettings = useCallback(
    (nextSettings: PomodoroSettings) => {
      const stamped: PomodoroSettings = {...nextSettings, updatedAt: Date.now()};
      setSettings(stamped);
      saveSettings(stamped);

      const current = timerRef.current;
      if (current.status === 'idle') {
        const updatedTimer: PomodoroTimerState = {
          ...current,
          remainingMs: getPhaseDurationMs(current.phase, stamped),
        };
        setTimer(updatedTimer);
        saveTimerState(updatedTimer);
      }

      if (syncConfigRef.current) {
        void performSync(undefined, {segments: [], settings: stamped});
      }
    },
    [performSync],
  );

  const updateSegmentActivity = useCallback(
    (id: string, activity: string) => {
      const {updated, history: nextHistory} = updateFocusSegmentActivity(id, activity);
      setHistory(nextHistory);
      if (updated && syncConfigRef.current) {
        void performSync(undefined, {segments: [updated], settings: null});
      }
    },
    [performSync],
  );

  const removeSegment = useCallback(
    (id: string) => {
      const {deleted, history: nextHistory} = deleteFocusSegment(id);
      setHistory(nextHistory);
      if (deleted && syncConfigRef.current) {
        void performSync(undefined, {segments: [deleted], settings: null});
      }
    },
    [performSync],
  );

  const clearHistory = useCallback(() => {
    const cloudEnabled = Boolean(syncConfigRef.current);
    const tombstoned = clearStoredHistory(cloudEnabled);
    setHistory([]);
    if (cloudEnabled && tombstoned.length > 0) {
      void performSync(undefined, {segments: tombstoned, settings: null});
    }
  }, [performSync]);

  const importHistoryJson = useCallback(
    (rawJson: string) => {
      const {importedCount, addedSegments, history: updated} = mergeImportedSegments(rawJson);
      setHistory(updated);
      if (addedSegments.length > 0 && syncConfigRef.current) {
        void performSync(undefined, {segments: addedSegments, settings: null});
      }
      return importedCount;
    },
    [performSync],
  );

  const connectCloudSync = useCallback(
    async (rawConfig: PomodoroSyncConfig) => {
      const cleanConfig: PomodoroSyncConfig = {
        endpoint: normalizeSyncEndpoint(rawConfig.endpoint),
        token: rawConfig.token.trim(),
      };
      if (!cleanConfig.endpoint || !cleanConfig.token) {
        throw new Error('Укажи URL Worker и токен синхронизации.');
      }

      setSyncState({
        enabled: true,
        status: 'syncing',
        lastSyncedAt: null,
        error: null,
      });

      const localSegments = loadHistoryRaw();
      const localSettings = loadSettings();
      const remote = await syncWithCloud(cleanConfig, {
        segments: localSegments,
        settings: localSettings.updatedAt ? localSettings : null,
      });

      saveSyncConfig(cleanConfig);
      setSyncConfig(cleanConfig);
      syncConfigRef.current = cleanConfig;

      const {history: mergedActive} = mergeRemoteSegments(remote.segments);
      setHistory(mergedActive);
      applyRemoteSettings(remote.settings);

      setSyncState({
        enabled: true,
        status: 'synced',
        lastSyncedAt: Date.now(),
        error: null,
      });
    },
    [applyRemoteSettings],
  );

  const disconnectCloudSync = useCallback(() => {
    saveSyncConfig(null);
    setSyncConfig(null);
    syncConfigRef.current = null;
    setSyncState({
      enabled: false,
      status: 'disabled',
      lastSyncedAt: null,
      error: null,
    });
  }, []);

  const syncNow = useCallback(() => performSync(), [performSync]);

  // Today's total minutes (including currently running focus segment live)
  const todayFocusMinutes = useMemo(() => {
    if (!hydrated) return 0;
    const todayKey = toLocalDateKey(new Date(nowMs));
    let totalMs = 0;

    for (const seg of history) {
      for (const slice of splitSegmentByHour(seg)) {
        if (slice.dateKey === todayKey) totalMs += slice.durationMs;
      }
    }

    if (
      timer.status === 'running' &&
      timer.phase === 'focus' &&
      timer.activeSegmentStartedAt !== null
    ) {
      const liveEnd = timer.endsAt !== null ? Math.min(nowMs, timer.endsAt) : nowMs;
      if (liveEnd > timer.activeSegmentStartedAt) {
        for (const slice of splitSegmentByHour({
          id: 'live',
          startedAt: timer.activeSegmentStartedAt,
          endedAt: liveEnd,
        })) {
          if (slice.dateKey === todayKey) totalMs += slice.durationMs;
        }
      }
    }

    return Math.round(totalMs / 60_000);
  }, [hydrated, history, timer, nowMs]);

  const recentActivities = useMemo(() => getDistinctActivities(history), [history]);

  const value = useMemo<PomodoroContextValue>(
    () => ({
      hydrated,
      timer,
      settings,
      history,
      recentActivities,
      remainingMs,
      todayFocusMinutes,
      widgetOpen,
      syncConfig,
      syncState,
      setWidgetOpen,
      setActivity,
      start,
      pause,
      reset,
      switchPhase,
      updateSettings,
      updateSegmentActivity,
      removeSegment,
      clearHistory,
      importHistoryJson,
      connectCloudSync,
      disconnectCloudSync,
      syncNow,
    }),
    [
      hydrated,
      timer,
      settings,
      history,
      recentActivities,
      remainingMs,
      todayFocusMinutes,
      widgetOpen,
      syncConfig,
      syncState,
      setWidgetOpen,
      setActivity,
      start,
      pause,
      reset,
      switchPhase,
      updateSettings,
      updateSegmentActivity,
      removeSegment,
      clearHistory,
      importHistoryJson,
      connectCloudSync,
      disconnectCloudSync,
      syncNow,
    ],
  );

  return <PomodoroContext.Provider value={value}>{children}</PomodoroContext.Provider>;
}

export function usePomodoro(): PomodoroContextValue {
  const ctx = useContext(PomodoroContext);
  if (!ctx) {
    throw new Error('usePomodoro must be used inside PomodoroProvider');
  }
  return ctx;
}
