/**
 * Database tables. Every statement is safe to run again, so the site creates
 * missing tables by itself the first time it talks to a fresh database.
 * To change a table later, add a new statement at the end (never edit old ones).
 */
export const schema = [
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS certifications (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL, issuer TEXT NOT NULL DEFAULT '', year TEXT NOT NULL DEFAULT '',
     position INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS trips (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     slug TEXT NOT NULL UNIQUE,
     title_en TEXT NOT NULL, title_fr TEXT NOT NULL DEFAULT '',
     country_en TEXT NOT NULL DEFAULT '', country_fr TEXT NOT NULL DEFAULT '',
     date TEXT NOT NULL DEFAULT '',
     start_date TEXT NOT NULL DEFAULT '', end_date TEXT NOT NULL DEFAULT '',
     intro_en TEXT NOT NULL DEFAULT '', intro_fr TEXT NOT NULL DEFAULT '',
     cover_id INTEGER,
     created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS photos (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
     key TEXT, thumb_key TEXT, width INTEGER, height INTEGER, tone TEXT,
     caption_en TEXT NOT NULL DEFAULT '', caption_fr TEXT NOT NULL DEFAULT '',
     position INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS photos_trip ON photos(trip_id, position)`,
  `CREATE TABLE IF NOT EXISTS visions (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     key TEXT, thumb_key TEXT, width INTEGER, height INTEGER, art TEXT,
     title_en TEXT NOT NULL, title_fr TEXT NOT NULL DEFAULT '',
     story_en TEXT NOT NULL DEFAULT '', story_fr TEXT NOT NULL DEFAULT '',
     position INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS pieces (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     title_en TEXT NOT NULL, title_fr TEXT NOT NULL DEFAULT '',
     when_en TEXT NOT NULL DEFAULT '', when_fr TEXT NOT NULL DEFAULT '',
     note_en TEXT NOT NULL DEFAULT '', note_fr TEXT NOT NULL DEFAULT '',
     photo1 TEXT, thumb1 TEXT, tone1 TEXT, photo2 TEXT, thumb2 TEXT, tone2 TEXT,
     main_photo_id INTEGER,
     position INTEGER NOT NULL DEFAULT 0)`,
  // Photos of a woodworking piece: the main one plus any in-progress shots.
  // (photo1/photo2 above are from before this table; their photos are moved here on start-up.)
  `CREATE TABLE IF NOT EXISTS piece_photos (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     piece_id INTEGER NOT NULL REFERENCES pieces(id) ON DELETE CASCADE,
     key TEXT, thumb_key TEXT, width INTEGER, height INTEGER, tone TEXT,
     position INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS piece_photos_piece ON piece_photos(piece_id, position)`,
  `CREATE TABLE IF NOT EXISTS drawings (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     key TEXT NOT NULL, thumb_key TEXT, width INTEGER, height INTEGER,
     desc_en TEXT NOT NULL DEFAULT '', desc_fr TEXT NOT NULL DEFAULT '',
     position INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS posts (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     lang TEXT NOT NULL CHECK (lang IN ('en','fr')),
     slug TEXT NOT NULL,
     title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
     body TEXT NOT NULL DEFAULT '',
     date TEXT NOT NULL,
     translation TEXT NOT NULL DEFAULT '',
     draft INTEGER NOT NULL DEFAULT 1,
     UNIQUE (lang, slug))`,
];
