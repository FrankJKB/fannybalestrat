/**
 * Everything that reads or writes the database (Cloudflare D1) and photo storage (R2).
 * Only import this from pages that are rendered on demand (`export const prerender = false`).
 */
import { env as cfEnv } from "cloudflare:workers";
import { schema } from "./schema";
import { seed } from "./seed";

// ---------- Minimal types for the two bindings we use ----------
type Row = Record<string, unknown>;
interface Stmt {
  bind(...v: unknown[]): Stmt;
  first<T = Row>(): Promise<T | null>;
  all<T = Row>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { last_row_id: number; changes: number } }>;
}
interface D1 { prepare(sql: string): Stmt; batch(s: Stmt[]): Promise<unknown>; }
interface R2Object { body: ReadableStream; httpMetadata?: { contentType?: string }; httpEtag: string; size: number }
interface R2 {
  get(key: string): Promise<R2Object | null>;
  put(key: string, value: ArrayBuffer | ReadableStream | Blob, opts?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  delete(keys: string | string[]): Promise<void>;
}
interface Env { DB?: D1; MEDIA?: R2; ACCESS_TEAM_DOMAIN?: string; ACCESS_AUD?: string }
export const env = cfEnv as unknown as Env;

// ---------- Setup ----------
let ready: Promise<void> | null = null;

/** The database, with its tables created (and, on your computer only, sample content added). */
/** Adds columns that later versions of the schema introduced to tables created before them. */
async function migrate(d: D1) {
  const cols = new Set((await d.prepare("PRAGMA table_info(trips)").all<{ name: string }>()).results.map((c) => c.name));
  for (const col of ["start_date", "end_date"]) {
    if (!cols.has(col)) await d.prepare(`ALTER TABLE trips ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`).run();
  }
  const pieceCols = new Set((await d.prepare("PRAGMA table_info(pieces)").all<{ name: string }>()).results.map((c) => c.name));
  if (!pieceCols.has("main_photo_id")) await d.prepare("ALTER TABLE pieces ADD COLUMN main_photo_id INTEGER").run();
}

/** Moves photos stored in the old photo1/photo2 columns of a piece into piece_photos (once: the columns are then cleared). */
async function movePiecePhotos(d: D1) {
  const old = (await d.prepare("SELECT * FROM pieces WHERE photo1 IS NOT NULL OR tone1 IS NOT NULL OR photo2 IS NOT NULL OR tone2 IS NOT NULL").all<Piece>()).results;
  for (const p of old) {
    const pairs = [[p.photo1, p.thumb1, p.tone1], [p.photo2, p.thumb2, p.tone2]].filter(([k, , t]) => k || t);
    for (const [i, [key, thumb, tone]] of pairs.entries()) {
      await d.prepare("INSERT INTO piece_photos (piece_id, key, thumb_key, tone, position) VALUES (?, ?, ?, ?, ?)").bind(p.id, key, thumb, tone, i).run();
    }
    await d.prepare("UPDATE pieces SET photo1 = NULL, thumb1 = NULL, tone1 = NULL, photo2 = NULL, thumb2 = NULL, tone2 = NULL WHERE id = ?").bind(p.id).run();
  }
}

export async function db(): Promise<D1> {
  const d = env.DB;
  if (!d) throw new Error("The DB binding is missing. See docs/admin-setup.md.");
  ready ??= (async () => {
    for (const sql of schema) await d.prepare(sql).run();
    await migrate(d);
    if (import.meta.env.DEV) await seed(d);
    await movePiecePhotos(d);
    // Trips saved before start/end dates existed: start on the 1st of their month
    await d.prepare("UPDATE trips SET start_date = date || '-01' WHERE start_date = '' AND date != ''").run();
  })().catch((e) => { ready = null; throw e; });
  await ready;
  return d;
}

export function media(): R2 {
  if (!env.MEDIA) throw new Error("The MEDIA binding is missing. See docs/admin-setup.md.");
  return env.MEDIA;
}

/** Public URL of a stored file */
export const mediaUrl = (key?: string | null) => (key ? `/media/${key}` : undefined);

// ---------- Types ----------
export interface Trip {
  id: number; slug: string; title_en: string; title_fr: string;
  /** Start month, YYYY-MM (kept in step with start_date) */
  date: string;
  /** YYYY-MM-DD, or "" */
  start_date: string; end_date: string;
  intro_en: string; intro_fr: string; cover_id: number | null;
}
export interface Photo {
  id: number; trip_id: number; key: string | null; thumb_key: string | null; width: number | null; height: number | null;
  tone: string | null; caption_en: string; caption_fr: string; position: number;
}
export interface Drawing {
  id: number; key: string; thumb_key: string | null; width: number | null; height: number | null;
  desc_en: string; desc_fr: string; position: number;
}
export interface PiecePhoto {
  id: number; piece_id: number; key: string | null; thumb_key: string | null; width: number | null; height: number | null; tone: string | null; position: number;
}
export interface Vision {
  id: number; key: string | null; thumb_key: string | null; width: number | null; height: number | null; art: string | null;
  title_en: string; title_fr: string; story_en: string; story_fr: string; position: number;
}
export interface Piece {
  /** photo1…tone2 are from before piece_photos and are empty once moved there */
  id: number; main_photo_id: number | null; title_en: string; title_fr: string; when_en: string; when_fr: string; note_en: string; note_fr: string;
  photo1: string | null; thumb1: string | null; tone1: string | null; photo2: string | null; thumb2: string | null; tone2: string | null;
  position: number;
}
export interface Post {
  id: number; lang: "en" | "fr"; slug: string; title: string; description: string; body: string;
  date: string; translation: string; draft: number;
}
export interface Cert { id: number; name: string; issuer: string; year: string; position: number }
/** The Off the clock rooms (and the book) that can have a cover photo */
export const coverRooms = ["visions", "drawings", "ram", "wood", "book"] as const;
export type CoverRoom = (typeof coverRooms)[number];
type CoverKeys = { [R in CoverRoom as `cover_${R}` | `cover_${R}_thumb`]: string };
export interface Settings extends CoverKeys { credly: string; book: string; cv: string; portrait: string }

/** Pick the right language, falling back to English when the French field is empty */
export const loc = (item: object, field: string, lang: "en" | "fr") => {
  const row = item as Row;
  return String((lang === "fr" && row[`${field}_fr`]) || row[`${field}_en`] || "");
};

// ---------- Reads ----------
export async function getSettings(): Promise<Settings> {
  const { results } = await (await db()).prepare("SELECT key, value FROM settings").all<{ key: string; value: string }>();
  const s = { credly: "", book: "", cv: "", portrait: "" } as Settings;
  for (const r of coverRooms) { s[`cover_${r}`] = ""; s[`cover_${r}_thumb`] = ""; }
  for (const r of results) if (r.key in s) s[r.key as keyof Settings] = r.value;
  return s;
}

export async function listCerts() {
  return (await (await db()).prepare("SELECT * FROM certifications ORDER BY position, id").all<Cert>()).results;
}

export type TripCard = Trip & { photo_count: number; cover_key: string | null; cover_thumb: string | null; cover_tone: string | null };
export async function listTrips(): Promise<TripCard[]> {
  const sql = `
    SELECT t.*,
      (SELECT COUNT(*) FROM photos p WHERE p.trip_id = t.id) AS photo_count,
      c.key AS cover_key, c.thumb_key AS cover_thumb, c.tone AS cover_tone
    FROM trips t
    LEFT JOIN photos c ON c.id = COALESCE(t.cover_id,
      (SELECT id FROM photos p2 WHERE p2.trip_id = t.id ORDER BY position, id LIMIT 1))
    ORDER BY t.start_date DESC, t.date DESC, t.id DESC`;
  return (await (await db()).prepare(sql).all<TripCard>()).results;
}

export async function getTrip(by: { slug?: string; id?: number }) {
  const d = await db();
  const trip = by.slug
    ? await d.prepare("SELECT * FROM trips WHERE slug = ?").bind(by.slug).first<Trip>()
    : await d.prepare("SELECT * FROM trips WHERE id = ?").bind(by.id).first<Trip>();
  if (!trip) return null;
  const photos = (await d.prepare("SELECT * FROM photos WHERE trip_id = ? ORDER BY position, id").bind(trip.id).all<Photo>()).results;
  return { trip, photos };
}

export async function listVisions() {
  return (await (await db()).prepare("SELECT * FROM visions ORDER BY position, id").all<Vision>()).results;
}

/** One page of visions, plus the total count for the page links */
export async function listVisionsPage(page: number, perPage: number) {
  const d = await db();
  const total = (await d.prepare("SELECT COUNT(*) AS n FROM visions").first<{ n: number }>())?.n ?? 0;
  const items = (await d.prepare("SELECT * FROM visions ORDER BY position, id LIMIT ? OFFSET ?").bind(perPage, (page - 1) * perPage).all<Vision>()).results;
  return { items, total };
}

/** Woodworking pieces, each with its photos: the main one first, then the others in order */
export async function listPieces() {
  const d = await db();
  const pieces = (await d.prepare("SELECT * FROM pieces ORDER BY position, id").all<Piece>()).results;
  const photos = (await d.prepare("SELECT * FROM piece_photos ORDER BY position, id").all<PiecePhoto>()).results;
  return pieces.map((p) => {
    const own = photos.filter((ph) => ph.piece_id === p.id);
    const main = own.find((ph) => ph.id === p.main_photo_id) ?? own[0];
    return { ...p, main: main ?? null, photos: main ? [main, ...own.filter((ph) => ph !== main)] : [], ordered: own };
  });
}

export async function listDrawings() {
  return (await (await db()).prepare("SELECT * FROM drawings ORDER BY position, id").all<Drawing>()).results;
}

export async function listPosts(lang?: "en" | "fr", { drafts = false } = {}) {
  const where = [lang ? "lang = ?" : "", drafts ? "" : "draft = 0"].filter(Boolean).join(" AND ");
  const stmt = (await db()).prepare(`SELECT * FROM posts ${where ? `WHERE ${where}` : ""} ORDER BY date DESC, id DESC`);
  return (await (lang ? stmt.bind(lang) : stmt).all<Post>()).results;
}

export async function getPost(by: { lang?: "en" | "fr"; slug?: string; id?: number }) {
  const d = await db();
  return by.id
    ? d.prepare("SELECT * FROM posts WHERE id = ?").bind(by.id).first<Post>()
    : d.prepare("SELECT * FROM posts WHERE lang = ? AND slug = ?").bind(by.lang, by.slug).first<Post>();
}

/** The same post in the other language, if one shares its translation key */
export async function getTranslation(post: Post) {
  if (!post.translation) return null;
  return (await db())
    .prepare("SELECT * FROM posts WHERE translation = ? AND lang != ? AND draft = 0")
    .bind(post.translation, post.lang)
    .first<Post>();
}

export async function counts() {
  const d = await db();
  const one = async (t: string) => ((await d.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first<{ n: number }>())?.n ?? 0);
  return { trips: await one("trips"), photos: await one("photos"), visions: await one("visions"), drawings: await one("drawings"), pieces: await one("pieces"), posts: await one("posts") };
}

// ---------- Helpers for writes ----------
/** "Lisbon, in late light!" → "lisbon-in-late-light" */
export function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "item";
}

/** Next position at the end of a list */
export async function nextPosition(table: string, where = "", ...args: unknown[]) {
  const r = await (await db()).prepare(`SELECT COALESCE(MAX(position), -1) + 1 AS p FROM ${table} ${where}`).bind(...args).first<{ p: number }>();
  return r?.p ?? 0;
}

/** Swap an item with its neighbour (dir -1 = up, 1 = down) inside an ordered list */
type Ordered = "photos" | "visions" | "drawings" | "pieces" | "piece_photos" | "certifications";

/**
 * Put rows in the order given (the admin's drag-and-drop). `ids` must be exactly the rows in
 * scope, so an order sent from a page that's out of date is refused instead of half-applied.
 */
export async function reorder(table: Ordered, ids: number[], scope?: { col: string; value: unknown }) {
  const d = await db();
  const where = scope ? `WHERE ${scope.col} = ?` : "";
  const stmt = d.prepare(`SELECT id FROM ${table} ${where}`);
  const have = new Set((await (scope ? stmt.bind(scope.value) : stmt).all<{ id: number }>()).results.map((r) => r.id));
  if (ids.length !== have.size || new Set(ids).size !== ids.length || !ids.every((id) => have.has(id))) {
    throw new Error("The list changed in the meantime: reload the page and arrange again.");
  }
  await d.batch(ids.map((id, n) => d.prepare(`UPDATE ${table} SET position = ? WHERE id = ?`).bind(n, id)));
}

export async function move(table: Ordered, id: number, dir: -1 | 1, scope?: { col: string; value: unknown }) {
  const d = await db();
  const where = scope ? `WHERE ${scope.col} = ?` : "";
  const stmt = d.prepare(`SELECT id, position FROM ${table} ${where} ORDER BY position, id`);
  const rows = (await (scope ? stmt.bind(scope.value) : stmt).all<{ id: number; position: number }>()).results;
  const i = rows.findIndex((r) => r.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= rows.length) return;
  // Renumber everything so positions are clean, then swap the two
  [rows[i], rows[j]] = [rows[j], rows[i]];
  await d.batch(rows.map((r, n) => d.prepare(`UPDATE ${table} SET position = ? WHERE id = ?`).bind(n, r.id)));
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const MAX_BYTES = 25 * 1024 * 1024;

/**
 * Store an uploaded file in R2 under a fresh random name and return its key.
 * `kind` limits what's accepted: images, or a PDF for the CV.
 */
export async function storeFile(file: unknown, folder: string, kind: "image" | "pdf" = "image"): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  const okType = kind === "pdf" ? file.type === "application/pdf" : IMAGE_TYPES.includes(file.type);
  if (!okType) throw new Error(kind === "pdf" ? "Please upload a PDF." : `Unsupported image type: ${file.type || "unknown"}`);
  if (file.size > MAX_BYTES) throw new Error("That file is over 25 MB.");
  const ext = kind === "pdf" ? "pdf" : (file.type.split("/")[1] ?? "img").replace("jpeg", "jpg");
  const key = `${folder}/${crypto.randomUUID()}.${ext}`;
  await media().put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
  return key;
}

export async function deleteFiles(...keys: (string | null | undefined)[]) {
  const list = [...new Set(keys.filter((k): k is string => !!k))];
  if (list.length) await media().delete(list);
}
