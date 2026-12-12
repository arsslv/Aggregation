CREATE TABLE IF NOT EXISTS pomodoro_segments (
  id TEXT PRIMARY KEY,
  started_at INTEGER NOT NULL,
  ended_at INTEGER NOT NULL,
  activity TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL,
  deleted_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_pomodoro_segments_started_at
  ON pomodoro_segments (started_at);

CREATE INDEX IF NOT EXISTS idx_pomodoro_segments_updated_at
  ON pomodoro_segments (updated_at);

CREATE TABLE IF NOT EXISTS pomodoro_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  focus_minutes INTEGER NOT NULL,
  short_break_minutes INTEGER NOT NULL,
  long_break_minutes INTEGER NOT NULL,
  cycles_before_long_break INTEGER NOT NULL,
  sound_enabled INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
