import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://fannybalestrat.com",
  // Links are written with a trailing slash; "ignore" also lets /media/photo.webp work without one.
  trailingSlash: "ignore",
  // Pages are static by default; pages that read the database say `export const prerender = false`.
  adapter: cloudflare({
    imageService: "compile",
    // Local copy of the database and photos used by `npm run dev`. Set CF_STATE_DIR to move it
    // (useful on Windows when the project sits in a very long folder path).
    persistState: process.env.CF_STATE_DIR ? { path: process.env.CF_STATE_DIR } : true,
  }),
  session: false,
  i18n: {
    defaultLocale: "en",
    locales: ["en", "fr"],
    // Every page lives under /en/ or /fr/ (src/pages/[lang]); "/" redirects to /en/ (src/pages/index.astro).
    // "manual" so that /admin and /media, which have no language, aren't turned into 404s.
    routing: "manual",
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: "en", locales: { en: "en-CA", fr: "fr-CA" } },
      filter: (page) => !page.includes("/admin/"),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
