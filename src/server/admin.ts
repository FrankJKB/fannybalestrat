/** Small helpers shared by the /admin pages. */
import type { AstroGlobal } from "astro";
import { storeFile } from "./db";

export const str = (f: FormData, key: string, max = 20000) => String(f.get(key) ?? "").trim().slice(0, max);
/** The new order from an Arrange strip: "12,7,9" → [12, 7, 9] */
export const idList = (f: FormData) =>
  String(f.get("order") ?? "").split(",").map((s) => Number.parseInt(s, 10)).filter(Number.isFinite);

export const num = (f: FormData, key: string) => {
  const n = Number.parseInt(String(f.get(key) ?? ""), 10);
  return Number.isFinite(n) ? n : null;
};
export const month = (f: FormData, key: string) => (/^\d{4}-\d{2}$/.test(str(f, key)) ? str(f, key) : "");
export const day = (f: FormData, key: string) => (/^\d{4}-\d{2}-\d{2}$/.test(str(f, key)) ? str(f, key) : new Date().toISOString().slice(0, 10));
/** "15/09/2020" (or with spaces, dashes or dots) → "2020-09-15"; "" when empty. Throws on anything else. */
const parseDmy = (value: string, label: string) => {
  if (!value) return "";
  const m = value.match(/^(\d{1,2})[\s/.-]+(\d{1,2})[\s/.-]+(\d{4})$/);
  const iso = m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : "";
  const d = new Date(`${iso}T00:00:00Z`);
  if (!m || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso) throw new Error(`${label}: use dd/mm/yyyy, e.g. 15/09/2020.`);
  return iso;
};
/** "2020-09-15" → "15/09/2020", for showing a stored date in a form */
export const toDmy = (iso: string) => (iso ? iso.split("-").reverse().join("/") : "");

/** A trip's start and end dates (stored as YYYY-MM-DD, either may be empty) plus its start month. */
export const tripDates = (f: FormData) => {
  const start = parseDmy(str(f, "start_date", 20), "Start date");
  const end = parseDmy(str(f, "end_date", 20), "End date");
  if (end && !start) throw new Error("Add a start date as well as the end date.");
  if (end && end < start) throw new Error("The end date is before the start date.");
  return { start, end, month: start.slice(0, 7) };
};
export const url = (f: FormData, key: string) => {
  const v = str(f, key, 500);
  if (!v) return "";
  if (!/^https:\/\//i.test(v)) throw new Error("Links must start with https://");
  return v;
};

/**
 * Runs the handler named by the form's `_action` field on POST, then redirects back
 * (post/redirect/get) with a short message. Returns null on GET.
 * A handler may return a path to go somewhere else, or a message.
 */
export async function handleActions(
  Astro: AstroGlobal,
  handlers: Record<string, (form: FormData) => Promise<string | { to: string; ok?: string } | void>>,
): Promise<Response | null> {
  if (Astro.request.method !== "POST") return null;
  const back = Astro.url.pathname;
  try {
    const form = await Astro.request.formData();
    const name = str(form, "_action");
    const handler = handlers[name];
    if (!handler) throw new Error(`Unknown action "${name}"`);
    const result = await handler(form);
    const to = typeof result === "object" ? result.to : back;
    const ok = typeof result === "object" ? (result.ok ?? "Saved") : (result ?? "Saved");
    return Astro.redirect(`${to}?ok=${encodeURIComponent(ok)}`, 303);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return Astro.redirect(`${back}?err=${encodeURIComponent(msg.slice(0, 300))}`, 303);
  }
}

export interface Stored { key: string; thumb: string | null; width: number | null; height: number | null }

/**
 * Saves the images of an upload form. The browser sends, for each picture, a resized
 * `file`, a small `thumb`, and its `width`/`height` (see AdminLayout's upload script).
 */
export async function storeImages(form: FormData, folder: string): Promise<Stored[]> {
  const files = form.getAll("file");
  const thumbs = form.getAll("thumb");
  const widths = form.getAll("width").map((v) => Number(v) || null);
  const heights = form.getAll("height").map((v) => Number(v) || null);
  const out: Stored[] = [];
  for (const [i, file] of files.entries()) {
    const key = await storeFile(file, folder);
    if (!key) continue;
    const thumbFile = thumbs[i];
    const thumb = thumbFile instanceof File && thumbFile.size ? await storeFile(thumbFile, folder) : null;
    out.push({ key, thumb, width: widths[i] ?? null, height: heights[i] ?? null });
  }
  return out;
}
