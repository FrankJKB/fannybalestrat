/**
 * Sample content for local development only (`npm run dev`).
 * The live site never runs this: it starts empty and you fill it from /admin.
 */
import trips from "./sample/trips.json";
import visions from "./sample/visions.json";
import pieces from "./sample/woodworking.json";
import certs from "./sample/certifications.json";
import posts from "./sample/posts.json";

interface Stmt { bind(...v: unknown[]): Stmt; first<T>(): Promise<T | null>; run(): Promise<{ meta: { last_row_id: number } }> }
interface D1 { prepare(sql: string): Stmt }

export async function seed(d: D1) {
  const done = await d.prepare("SELECT value FROM settings WHERE key = 'seeded'").first<{ value: string }>();
  if (done) return;

  for (const c of certs) {
    await d.prepare("INSERT INTO certifications (name, issuer, year, position) VALUES (?, ?, ?, ?)").bind(c.name, c.issuer, c.year, c.order).run();
  }
  for (const t of trips) {
    const { meta } = await d
      .prepare("INSERT INTO trips (slug, title_en, title_fr, country_en, country_fr, date, intro_en, intro_fr) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(t.id, t.title.en, t.title.fr, t.country.en, t.country.fr, t.date, t.intro.en, t.intro.fr)
      .run();
    for (const [i, p] of t.photos.entries()) {
      const [w, h] = p.ratio.split("/").map(Number);
      await d
        .prepare("INSERT INTO photos (trip_id, tone, width, height, caption_en, caption_fr, position) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .bind(meta.last_row_id, p.tone, w * 100, h * 100, p.caption.en, p.caption.fr, i)
        .run();
    }
  }
  for (const v of visions) {
    await d
      .prepare("INSERT INTO visions (art, title_en, title_fr, story_en, story_fr, position) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(v.art, v.title.en, v.title.fr, v.story.en, v.story.fr, v.order)
      .run();
  }
  for (const p of pieces) {
    await d
      .prepare("INSERT INTO pieces (title_en, title_fr, when_en, when_fr, note_en, note_fr, tone1, tone2, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(p.title.en, p.title.fr, p.when.en, p.when.fr, p.note.en, p.note.fr, p.photos[0]?.tone ?? null, p.photos[1]?.tone ?? null, p.order)
      .run();
  }
  for (const p of posts) {
    await d
      .prepare("INSERT INTO posts (lang, slug, title, description, body, date, translation, draft) VALUES (?, ?, ?, ?, ?, ?, ?, 0)")
      .bind(p.lang, p.slug, p.title, p.description, p.body, p.date, p.translation)
      .run();
  }
  await d.prepare("INSERT INTO settings (key, value) VALUES ('seeded', '1')").run();
}
