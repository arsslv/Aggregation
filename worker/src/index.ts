interface Env {
  DB: D1Database;
  SYNC_TOKEN: string;
  ALLOWED_ORIGINS?: string;
}

interface SegmentRow {
  id: string;
  started_at: number;
  ended_at: number;
  activity: string;
  updated_at: number;
  deleted_at: number | null;
}

interface SettingsRow {
  focus_minutes: number;
  short_break_minutes: number;
  long_break_minutes: number;
  cycles_before_long_break: number;
  sound_enabled: number;
  updated_at: number;
}

interface IncomingSegment {
  id: string;
  startedAt: number;
  endedAt: number;
  activity?: string;
  updatedAt?: number;
  deletedAt?: number | null;
}

interface IncomingSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  cyclesBeforeLongBreak: number;
  soundEnabled: boolean;
  updatedAt?: number;
}

interface SyncPayload {
  segments?: unknown;
  settings?: unknown;
}

const MAX_ACTIVITY_LENGTH = 80;
const MIN_SEGMENT_MS = 1000;
const MAX_BATCH_UPSERT = 2000;

function normalizeActivity(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_ACTIVITY_LENGTH);
}

function clampInt(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function sanitizeSegment(raw: unknown, fallbackNow: number): IncomingSegment | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    obj.id.length === 0 ||
    obj.id.length > 128 ||
    typeof obj.startedAt !== 'number' ||
    !Number.isFinite(obj.startedAt) ||
    typeof obj.endedAt !== 'number' ||
    !Number.isFinite(obj.endedAt) ||
    obj.endedAt - obj.startedAt < MIN_SEGMENT_MS
  ) {
    return null;
  }

  const updatedAt =
    typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) && obj.updatedAt > 0
      ? Math.round(obj.updatedAt)
      : fallbackNow;

  const deletedAt =
    typeof obj.deletedAt === 'number' && Number.isFinite(obj.deletedAt) && obj.deletedAt > 0
      ? Math.round(obj.deletedAt)
      : null;

  return {
    id: obj.id,
    startedAt: Math.round(obj.startedAt),
    endedAt: Math.round(obj.endedAt),
    activity: normalizeActivity(obj.activity),
    updatedAt,
    deletedAt,
  };
}

function sanitizeSettings(raw: unknown, fallbackNow: number): IncomingSettings | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const focusMinutes = clampInt(obj.focusMinutes, 1, 180);
  const shortBreakMinutes = clampInt(obj.shortBreakMinutes, 1, 60);
  const longBreakMinutes = clampInt(obj.longBreakMinutes, 1, 90);
  const cyclesBeforeLongBreak = clampInt(obj.cyclesBeforeLongBreak, 1, 12);
  if (
    focusMinutes === null ||
    shortBreakMinutes === null ||
    longBreakMinutes === null ||
    cyclesBeforeLongBreak === null ||
    typeof obj.soundEnabled !== 'boolean'
  ) {
    return null;
  }

  const updatedAt =
    typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) && obj.updatedAt > 0
      ? Math.round(obj.updatedAt)
      : fallbackNow;

  return {
    focusMinutes,
    shortBreakMinutes,
    longBreakMinutes,
    cyclesBeforeLongBreak,
    soundEnabled: obj.soundEnabled,
    updatedAt,
  };
}

function buildCorsHeaders(request: Request, env: Env): Headers {
  const headers = new Headers();
  const origin = request.headers.get('Origin');
  const allowedList = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

  if (origin && (allowedList.includes('*') || allowedList.includes(origin))) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Vary', 'Origin');
  }

  headers.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  headers.set('Access-Control-Max-Age', '86400');
  return headers;
}

function jsonResponse(
  data: unknown,
  status: number,
  corsHeaders: Headers,
): Response {
  const headers = new Headers(corsHeaders);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', 'no-store');
  return new Response(JSON.stringify(data), {status, headers});
}

function timingSafeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i += 1) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

function isAuthorized(request: Request, env: Env): boolean {
  const expected = env.SYNC_TOKEN?.trim();
  if (!expected) return false;
  const authHeader = request.headers.get('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) return false;
  const provided = authHeader.slice('Bearer '.length).trim();
  return timingSafeEqual(provided, expected);
}

function formatSegmentRow(row: SegmentRow) {
  return {
    id: row.id,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    ...(row.activity ? {activity: row.activity} : {}),
    updatedAt: row.updated_at,
    ...(row.deleted_at !== null ? {deletedAt: row.deleted_at} : {}),
  };
}

function formatSettingsRow(row: SettingsRow | null) {
  if (!row) return null;
  return {
    focusMinutes: row.focus_minutes,
    shortBreakMinutes: row.short_break_minutes,
    longBreakMinutes: row.long_break_minutes,
    cyclesBeforeLongBreak: row.cycles_before_long_break,
    soundEnabled: Boolean(row.sound_enabled),
    updatedAt: row.updated_at,
  };
}

async function readFullState(db: D1Database) {
  const [segmentsResult, settingsRow] = await Promise.all([
    db
      .prepare(
        `SELECT id, started_at, ended_at, activity, updated_at, deleted_at
         FROM pomodoro_segments
         ORDER BY started_at ASC`,
      )
      .all<SegmentRow>(),
    db
      .prepare(
        `SELECT focus_minutes, short_break_minutes, long_break_minutes,
                cycles_before_long_break, sound_enabled, updated_at
         FROM pomodoro_settings
         WHERE id = 1`,
      )
      .first<SettingsRow>(),
  ]);

  return {
    segments: (segmentsResult.results ?? []).map(formatSegmentRow),
    settings: formatSettingsRow(settingsRow ?? null),
    serverTime: Date.now(),
  };
}

async function upsertSegments(db: D1Database, segments: IncomingSegment[]) {
  if (segments.length === 0) return;

  const stmt = db.prepare(
    `INSERT INTO pomodoro_segments (id, started_at, ended_at, activity, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       started_at = excluded.started_at,
       ended_at = excluded.ended_at,
       activity = excluded.activity,
       updated_at = excluded.updated_at,
       deleted_at = excluded.deleted_at
     WHERE excluded.updated_at >= pomodoro_segments.updated_at`,
  );

  // Batch in chunks of 100 to stay comfortably under D1 statement limits
  const chunkSize = 100;
  for (let i = 0; i < segments.length; i += chunkSize) {
    const chunk = segments.slice(i, i + chunkSize);
    await db.batch(
      chunk.map(seg =>
        stmt.bind(
          seg.id,
          seg.startedAt,
          seg.endedAt,
          seg.activity ?? '',
          seg.updatedAt ?? Date.now(),
          seg.deletedAt ?? null,
        ),
      ),
    );
  }
}

async function upsertSettings(db: D1Database, settings: IncomingSettings) {
  await db
    .prepare(
      `INSERT INTO pomodoro_settings (
         id, focus_minutes, short_break_minutes, long_break_minutes,
         cycles_before_long_break, sound_enabled, updated_at
       )
       VALUES (1, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         focus_minutes = excluded.focus_minutes,
         short_break_minutes = excluded.short_break_minutes,
         long_break_minutes = excluded.long_break_minutes,
         cycles_before_long_break = excluded.cycles_before_long_break,
         sound_enabled = excluded.sound_enabled,
         updated_at = excluded.updated_at
       WHERE excluded.updated_at >= pomodoro_settings.updated_at`,
    )
    .bind(
      settings.focusMinutes,
      settings.shortBreakMinutes,
      settings.longBreakMinutes,
      settings.cyclesBeforeLongBreak,
      settings.soundEnabled ? 1 : 0,
      settings.updatedAt ?? Date.now(),
    )
    .run();
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const corsHeaders = buildCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, {status: 204, headers: corsHeaders});
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (request.method === 'GET' && path === '/api/health') {
      return jsonResponse({ok: true, service: 'aggregation-pomodoro-sync'}, 200, corsHeaders);
    }

    if (!isAuthorized(request, env)) {
      return jsonResponse({error: 'Unauthorized'}, 401, corsHeaders);
    }

    try {
      // GET /api/sync -> full remote state (segments including tombstones + settings)
      if (request.method === 'GET' && path === '/api/sync') {
        const state = await readFullState(env.DB);
        return jsonResponse(state, 200, corsHeaders);
      }

      // POST /api/sync -> merge client segments & settings into D1 and return canonical state
      if (request.method === 'POST' && path === '/api/sync') {
        const body = (await request.json().catch(() => null)) as SyncPayload | null;
        if (!body || typeof body !== 'object') {
          return jsonResponse({error: 'Invalid JSON payload'}, 400, corsHeaders);
        }

        const now = Date.now();
        if (Array.isArray(body.segments)) {
          if (body.segments.length > MAX_BATCH_UPSERT) {
            return jsonResponse(
              {error: `Too many segments in one sync batch (max ${MAX_BATCH_UPSERT})`},
              400,
              corsHeaders,
            );
          }
          const validSegments = body.segments
            .map(item => sanitizeSegment(item, now))
            .filter((item): item is IncomingSegment => item !== null);
          await upsertSegments(env.DB, validSegments);
        }

        if (body.settings !== undefined && body.settings !== null) {
          const validSettings = sanitizeSettings(body.settings, now);
          if (validSettings) {
            await upsertSettings(env.DB, validSettings);
          }
        }

        const state = await readFullState(env.DB);
        return jsonResponse(state, 200, corsHeaders);
      }

      // DELETE /api/segments/:id -> soft-delete a segment (tombstone)
      const deleteMatch = path.match(/^\/api\/segments\/([^/]+)$/);
      if (request.method === 'DELETE' && deleteMatch) {
        const id = decodeURIComponent(deleteMatch[1]);
        const now = Date.now();
        await env.DB.prepare(
          `UPDATE pomodoro_segments
           SET deleted_at = ?, updated_at = ?
           WHERE id = ?`,
        )
          .bind(now, now, id)
          .run();
        return jsonResponse({ok: true, id, deletedAt: now}, 200, corsHeaders);
      }

      return jsonResponse({error: 'Not found'}, 404, corsHeaders);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Internal server error';
      return jsonResponse({error: message}, 500, corsHeaders);
    }
  },
};
