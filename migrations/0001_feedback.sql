-- Feedback from the app: a 1-5 rating and/or a short message
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  message TEXT,
  context TEXT NOT NULL,
  lang TEXT NOT NULL,
  -- Salted daily hash of the sender's IP, only for rate limiting; not reversible to the IP
  sender TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS feedback_sender_time ON feedback (sender, created_at);
