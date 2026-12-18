import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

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
      /** Kept in the repo but not shown on the site */
      hidden: z.boolean().default(false),
    }),
});

export const collections = { projects };
// Off the clock and profile content live in the database (src/server/db.ts) and are edited at /admin.
