import type {FocusSegment, PomodoroSettings, PomodoroSyncConfig} from './types';
import {normalizeSyncEndpoint} from './storage';

export interface RemoteSyncResponse {
  segments: FocusSegment[];
  settings: PomodoroSettings | null;
  serverTime: number;
}

function buildSyncUrl(endpoint: string, path: string): string {
  const base = normalizeSyncEndpoint(endpoint);
  if (!base) {
    throw new Error('Не указан URL Cloudflare Worker.');
  }
  return `${base}${path}`;
}

async function parseErrorMessage(response: Response): Promise<string> {
  if (response.status === 401) {
    return 'Неверный токен синхронизации (401 Unauthorized).';
  }
  try {
    const body = (await response.json()) as {error?: unknown};
    if (typeof body.error === 'string' && body.error.trim()) {
      return `${body.error} (${response.status})`;
    }
  } catch {
    // Fallback to HTTP status text
  }
  return `Ошибка сервера синхронизации (${response.status}).`;
}

/**
 * Sends local changes (segments + optional settings) to the Cloudflare Worker
 * and receives the full merged canonical state from D1.
 */
export async function syncWithCloud(
  config: PomodoroSyncConfig,
  payload: {
    segments?: FocusSegment[];
    settings?: PomodoroSettings | null;
  },
): Promise<RemoteSyncResponse> {
  const url = buildSyncUrl(config.endpoint, '/api/sync');
  const hasPayload =
    (payload.segments && payload.segments.length > 0) ||
    (payload.settings !== undefined && payload.settings !== null);

  let response: Response;
  try {
    response = await fetch(url, {
      method: hasPayload ? 'POST' : 'GET',
      headers: {
        Authorization: `Bearer ${config.token}`,
        ...(hasPayload ? {'Content-Type': 'application/json'} : {}),
      },
      ...(hasPayload ? {body: JSON.stringify(payload)} : {}),
    });
  } catch {
    throw new Error(
      'Не удалось подключиться к Worker. Проверь URL, интернет-соединение и ALLOWED_ORIGINS в wrangler.toml.',
    );
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  const data = (await response.json()) as Partial<RemoteSyncResponse>;
  return {
    segments: Array.isArray(data.segments) ? data.segments : [],
    settings: data.settings ?? null,
    serverTime: typeof data.serverTime === 'number' ? data.serverTime : Date.now(),
  };
}
