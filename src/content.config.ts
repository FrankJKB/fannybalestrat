import { defineCollection } from "astro:content";
import { glob, file } from "astro/loaders";
import { z } from "astro/zod";

const localized = z.object({ en: z.string(), fr: z.string() });

/**
 * Placeholder photos: until real photos are uploaded, `tone` picks a soft gradient
 * (g1–g8) and `ratio` sets its shape. Once a photo exists, `src` replaces it.
 */
const photo = z.object({
  src: z.string().optional(),
  tone: z.string().default("g1"),
  ratio: z.string().default("4/5"),
  caption: localized,
});

/** Work: one Markdown file per project and language, e.g. projects/en/hypno.md */
const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number(),
      year: z.string(),
      dek: z.string(),
      summary: z.string(),
      role: z.string(),
      type: z.string(),
      stack: z.array(z.string()),
      image: image(),
      imageAlt: z.string(),
      caption: z.string(),
      status: z.enum(["rebuilding", "offline"]).optional(),
      site: z.string().url().optional(),
      source: z.string().url().optional(),
      short: z.boolean().default(false),
      featured: z.boolean().default(false),
    }),
});

/** Writing: one Markdown file per post and language, e.g. writing/en/my-post.md */
const writing = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/writing" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    cover: z.object({ src: z.string().optional(), tone: z.string().default("g6") }).optional(),
    draft: z.boolean().default(false),
    /** Same value on the English and French version of a post, so the EN/FR switch links them */
    translation: z.string().optional(),
  }),
});

/** RAM: one entry per trip */
const trips = defineCollection({
  loader: file("./src/data/trips.json"),
  schema: z.object({
    title: localized,
    country: localized,
    date: z.string().regex(/^\d{4}-\d{2}$/, "Use YYYY-MM"),
    intro: localized,
    cover: photo.omit({ caption: true }),
    photos: z.array(photo),
  }),
});

/** Sci-fi visions: one image and a short story each */
const visions = defineCollection({
  loader: file("./src/data/visions.json"),
  schema: z.object({
    order: z.number(),
    title: localized,
    story: localized,
    src: z.string().optional(),
    art: z.string().default("ringed"),
  }),
});

/** Woodworking: one or two photos and a note per piece */
const woodworking = defineCollection({
  loader: file("./src/data/woodworking.json"),
  schema: z.object({
    order: z.number(),
    title: localized,
    when: localized,
    note: localized,
    photos: z.array(z.object({ src: z.string().optional(), tone: z.string().default("ph-wood") })).min(1).max(2),
  }),
});

/** Certifications listed under About */
const certifications = defineCollection({
  loader: file("./src/data/certifications.json"),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    issuer: z.string(),
    year: z.string(),
  }),
});

export const collections = { projects, writing, trips, visions, woodworking, certifications };
