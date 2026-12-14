CREATE TABLE IF NOT EXISTS reviews (
 id TEXT PRIMARY KEY, station INTEGER NOT NULL, created TEXT NOT NULL,
 comment TEXT NOT NULL, photo TEXT NOT NULL, approved INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS reviews_feed ON reviews(station,approved,created DESC);
