import { getCollection } from "astro:content";
import { langs, type Lang } from "./i18n/ui";

/** Entries of a per-language Markdown collection (ids look like "en/hypno") */
const inLang = <T extends { id: string }>(entries: T[], lang: Lang) => entries.filter((e) => e.id.startsWith(`${lang}/`));
export const slugOf = (id: string) => id.split("/").slice(1).join("/");

export async function getProjects(lang: Lang) {
  return inLang(await getCollection("projects"), lang).filter((p) => !p.data.hidden).sort((a, b) => a.data.order - b.data.order);
}

/** For pages rendered on demand: the language from the URL, or null if it isn't one we serve */
export const langParam = (value: string | undefined) => (langs.includes(value as Lang) ? (value as Lang) : null);

export function readingMinutes(markdown: string) {
  const words = markdown.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
