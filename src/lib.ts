import { getCollection, type CollectionEntry } from "astro:content";
import type { Lang } from "./i18n/ui";

/** Entries of a per-language Markdown collection (ids look like "en/hypno") */
const inLang = <T extends { id: string }>(entries: T[], lang: Lang) => entries.filter((e) => e.id.startsWith(`${lang}/`));
export const slugOf = (id: string) => id.split("/").slice(1).join("/");

export async function getProjects(lang: Lang) {
  return inLang(await getCollection("projects"), lang).sort((a, b) => a.data.order - b.data.order);
}

export async function getPosts(lang: Lang) {
  return inLang(await getCollection("writing", (p) => import.meta.env.DEV || !p.data.draft), lang).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
}

export async function getTrips() {
  return (await getCollection("trips")).sort((a, b) => b.data.date.localeCompare(a.data.date));
}

export const byOrder = <T extends { data: { order: number } }>(list: T[]) => list.sort((a, b) => a.data.order - b.data.order);

export function readingMinutes(post: CollectionEntry<"writing">) {
  const words = (post.body ?? "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
