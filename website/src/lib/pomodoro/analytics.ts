import type {
  DailyStat,
  FocusSegment,
  HeatmapRow,
  HourlyAverageStat,
  HourlySlice,
  PomodoroAnalytics,
  StatsPeriod,
} from './types';

const SHORT_MONTHS_RU = [
  'янв',
  'фев',
  'мар',
  'апр',
  'май',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
] as const;

const SHORT_WEEKDAYS_RU = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'] as const;

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function toLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseLocalDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

export function addLocalDays(date: Date, deltaDays: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + deltaDays, 0, 0, 0, 0);
}

export function formatShortDate(dateKey: string): string {
  const d = parseLocalDateKey(dateKey);
  return `${d.getDate()} ${SHORT_MONTHS_RU[d.getMonth()]}`;
}

export function formatFullDate(dateKey: string): string {
  const d = parseLocalDateKey(dateKey);
  return `${d.getDate()} ${SHORT_MONTHS_RU[d.getMonth()]} ${d.getFullYear()} (${SHORT_WEEKDAYS_RU[d.getDay()]})`;
}

export function formatMinutesRu(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0 мин';
  if (totalMinutes < 1) {
    const seconds = Math.max(1, Math.round(totalMinutes * 60));
    return `${seconds} сек`;
  }
  const rounded = Math.round(totalMinutes);
  const hours = Math.floor(rounded / 60);
  const minutes = rounded % 60;
  if (hours === 0) return `${minutes} мин`;
  if (minutes === 0) return `${hours} ч`;
  return `${hours} ч ${minutes} мин`;
}

export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${pad2(minutes)}:${pad2(seconds)}`;
}

export function formatHourRange(hour: number): string {
  return `${pad2(hour)}:00–${pad2((hour + 1) % 24)}:00`;
}

export function formatTimeStamp(ts: number): string {
  const d = new Date(ts);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/**
 * Splits a single focus segment across local hour and day boundaries.
 * Example: 23:50 -> 00:15 yields 10 minutes on day D hour 23 and 15 minutes on day D+1 hour 0.
 */
export function splitSegmentByHour(segment: FocusSegment): HourlySlice[] {
  if (segment.endedAt <= segment.startedAt) return [];

  const slices: HourlySlice[] = [];
  let cursor = segment.startedAt;

  while (cursor < segment.endedAt) {
    const current = new Date(cursor);
    const year = current.getFullYear();
    const month = current.getMonth();
    const day = current.getDate();
    const hour = current.getHours();

    let nextBoundary = new Date(year, month, day, hour + 1, 0, 0, 0).getTime();
    // Guard against any DST fallback anomaly where local hour+1 could be <= cursor
    if (nextBoundary <= cursor) {
      nextBoundary = cursor + (3_600_000 - (cursor % 3_600_000));
    }

    const sliceEnd = Math.min(segment.endedAt, nextBoundary);
    const durationMs = sliceEnd - cursor;

    if (durationMs > 0) {
      slices.push({
        dateKey: toLocalDateKey(current),
        hour,
        durationMs,
      });
    }

    cursor = sliceEnd;
  }

  return slices;
}

function getPeriodDates(period: StatsPeriod, slices: HourlySlice[], now: Date): string[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);

  if (period === 'all') {
    if (slices.length === 0) {
      // Show last 7 days when empty so charts have a clean axis
      return getPeriodDates('7d', [], now);
    }
    let earliestKey = toLocalDateKey(today);
    for (const slice of slices) {
      if (slice.dateKey < earliestKey) {
        earliestKey = slice.dateKey;
      }
    }
    const start = parseLocalDateKey(earliestKey);
    const dates: string[] = [];
    for (let cursor = start; cursor.getTime() <= today.getTime(); cursor = addLocalDays(cursor, 1)) {
      dates.push(toLocalDateKey(cursor));
    }
    return dates;
  }

  const daysCount =
    period === '7d' ? 7 : period === '14d' ? 14 : period === '30d' ? 30 : 90;

  const dates: string[] = [];
  for (let offset = daysCount - 1; offset >= 0; offset -= 1) {
    dates.push(toLocalDateKey(addLocalDays(today, -offset)));
  }
  return dates;
}

const DAY_PARTS = [
  {label: 'Ночь', range: '00:00–06:00', hours: [0, 1, 2, 3, 4, 5]},
  {label: 'Утро', range: '06:00–12:00', hours: [6, 7, 8, 9, 10, 11]},
  {label: 'День', range: '12:00–18:00', hours: [12, 13, 14, 15, 16, 17]},
  {label: 'Вечер', range: '18:00–24:00', hours: [18, 19, 20, 21, 22, 23]},
] as const;

export function buildPomodoroAnalytics(
  segments: FocusSegment[],
  period: StatsPeriod,
  now: Date = new Date(),
): PomodoroAnalytics {
  const allSlices = segments.flatMap(splitSegmentByHour);
  const dateKeys = getPeriodDates(period, allSlices, now);
  const dateSet = new Set(dateKeys);

  // Map: dateKey -> Float64Array/number[24] of milliseconds
  const gridMs = new Map<string, number[]>();
  for (const key of dateKeys) {
    gridMs.set(key, Array.from({length: 24}, () => 0));
  }

  for (const slice of allSlices) {
    if (!dateSet.has(slice.dateKey)) continue;
    const row = gridMs.get(slice.dateKey);
    if (row) {
      row[slice.hour] += slice.durationMs;
    }
  }

  // Count segments overlapping the selected date range
  const periodStartMs = parseLocalDateKey(dateKeys[0]).getTime();
  const periodEndMs = addLocalDays(parseLocalDateKey(dateKeys[dateKeys.length - 1]), 1).getTime();
  const segmentsCount = segments.filter(
    seg => seg.endedAt > periodStartMs && seg.startedAt < periodEndMs,
  ).length;

  let totalMinutes = 0;
  let activeDays = 0;
  let maxCellMinutes = 0;
  const hourTotalsMin = Array.from({length: 24}, () => 0);

  const daily: DailyStat[] = dateKeys.map(dateKey => {
    const hoursMs = gridMs.get(dateKey) ?? Array.from({length: 24}, () => 0);
    let dayMinutes = 0;
    for (let h = 0; h < 24; h += 1) {
      const mins = hoursMs[h] / 60_000;
      dayMinutes += mins;
      hourTotalsMin[h] += mins;
      if (mins > maxCellMinutes) maxCellMinutes = mins;
    }
    totalMinutes += dayMinutes;
    if (dayMinutes > 0) activeDays += 1;

    return {
      dateKey,
      shortLabel: formatShortDate(dateKey),
      fullLabel: formatFullDate(dateKey),
      totalMinutes: Number(dayMinutes.toFixed(1)),
      totalHours: Number((dayMinutes / 60).toFixed(2)),
    };
  });

  // Heatmap shows newest days at the top for quick inspection
  const heatmap: HeatmapRow[] = [...dateKeys].reverse().map(dateKey => {
    const hoursMs = gridMs.get(dateKey) ?? Array.from({length: 24}, () => 0);
    const hours = hoursMs.map(ms => Number((ms / 60_000).toFixed(1)));
    const rowTotal = hoursMs.reduce((sum, ms) => sum + ms, 0) / 60_000;
    return {
      dateKey,
      label: formatShortDate(dateKey),
      fullLabel: formatFullDate(dateKey),
      totalMinutes: Number(rowTotal.toFixed(1)),
      hours,
    };
  });

  const periodDays = dateKeys.length;
  const hourlyAverage: HourlyAverageStat[] = hourTotalsMin.map((totalMin, hour) => ({
    hour,
    label: pad2(hour),
    avgMinutes: Number((totalMin / Math.max(1, periodDays)).toFixed(1)),
    avgActiveDaysMinutes: Number((totalMin / Math.max(1, activeDays)).toFixed(1)),
    totalMinutes: Number(totalMin.toFixed(1)),
  }));

  let peakHour: number | null = null;
  let peakHourAvgMinutes = 0;
  for (const item of hourlyAverage) {
    if (item.avgMinutes > peakHourAvgMinutes) {
      peakHourAvgMinutes = item.avgMinutes;
      peakHour = item.hour;
    }
  }

  let bestDayPart: PomodoroAnalytics['summary']['bestDayPart'] = null;
  if (totalMinutes > 0) {
    for (const part of DAY_PARTS) {
      const minutes = part.hours.reduce<number>((sum, h) => sum + hourTotalsMin[h], 0);
      if (!bestDayPart || minutes > bestDayPart.minutes) {
        bestDayPart = {
          label: part.label,
          range: part.range,
          minutes: Number(minutes.toFixed(1)),
          sharePercent: Math.round((minutes / totalMinutes) * 100),
        };
      }
    }
  }

  return {
    daily,
    hourlyAverage,
    heatmap,
    maxCellMinutes: Number(maxCellMinutes.toFixed(1)),
    summary: {
      totalMinutes: Number(totalMinutes.toFixed(1)),
      periodDays,
      activeDays,
      avgMinutesPerDay: Number((totalMinutes / Math.max(1, periodDays)).toFixed(1)),
      avgMinutesPerActiveDay:
        activeDays > 0 ? Number((totalMinutes / activeDays).toFixed(1)) : 0,
      segmentsCount,
      peakHour,
      peakHourAvgMinutes,
      bestDayPart,
    },
  };
}

/**
 * Generates deterministic realistic sample segments for preview mode (never saved to localStorage).
 */
export function generateDemoSegments(now: Date = new Date()): FocusSegment[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const result: FocusSegment[] = [];
  let counter = 1;

  // Patterns across the last 14 days, including a midnight-crossing session to demonstrate splitting
  const dayTemplates: Array<Array<[number, number, number]>> = [
    [[9, 45, 25], [10, 20, 25], [11, 0, 25], [14, 15, 25], [15, 0, 25], [20, 30, 25]],
    [[10, 0, 25], [10, 35, 25], [11, 15, 25], [16, 20, 25], [17, 0, 25]],
    [[9, 20, 25], [10, 0, 25], [10, 40, 25], [14, 40, 25], [15, 20, 25], [23, 50, 25]],
    [[10, 15, 25], [11, 0, 25], [15, 10, 25], [15, 50, 25]],
    [[9, 30, 25], [10, 10, 25], [10, 50, 25], [11, 30, 25], [14, 0, 25], [14, 45, 25], [16, 0, 25]],
    [[11, 10, 25], [11, 45, 25], [19, 30, 25]],
    [], // Rest day
  ];

  for (let daysAgo = 13; daysAgo >= 0; daysAgo -= 1) {
    const base = addLocalDays(today, -daysAgo);
    const template = dayTemplates[daysAgo % dayTemplates.length];
    for (const [hour, minute, durationMin] of template) {
      const startedAt = new Date(
        base.getFullYear(),
        base.getMonth(),
        base.getDate(),
        hour,
        minute,
        0,
        0,
      ).getTime();
      const endedAt = startedAt + durationMin * 60_000;
      if (endedAt <= now.getTime()) {
        result.push({
          id: `demo-${counter}`,
          startedAt,
          endedAt,
        });
        counter += 1;
      }
    }
  }

  return result;
}
