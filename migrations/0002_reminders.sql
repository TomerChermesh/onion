-- Morning reminders: one row per device that turned them on
CREATE TABLE IF NOT EXISTS reminders (
  -- SHA-256 of the push endpoint
  id TEXT PRIMARY KEY,
  -- The push subscription (endpoint and keys), as JSON
  sub TEXT NOT NULL,
  -- The plan without place names: coordinates on a ~1 km grid, times, indoors/outdoors, travel
  plan TEXT NOT NULL,
  -- Days, time, weekend time
  schedule TEXT NOT NULL,
  tz TEXT NOT NULL,
  -- Local date of the last reminder sent, so each day gets one
  last_sent TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
