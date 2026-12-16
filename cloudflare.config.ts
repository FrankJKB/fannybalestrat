import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "fannybalestrat",
    compatibilityDate: "2026-12-01",
    entrypoint: "@astrojs/cloudflare/entrypoints/server",
    env: {
      /** Database for Off the clock and profile content. Created automatically on first deploy. */
      DB: bindings.d1({ name: "fannybalestrat" }),
      /** Photo and file storage. Created automatically on first deploy. */
      MEDIA: bindings.r2({ name: "fannybalestrat-media" }),
      /**
       * Cloudflare Access, which guards /admin. Fill these in from the Zero Trust dashboard
       * (see docs/admin-setup.md). Until both are set, /admin refuses every request.
       */
      ACCESS_TEAM_DOMAIN: bindings.text(""), // e.g. "fanny.cloudflareaccess.com"
      ACCESS_AUD: bindings.text(""), // the Application Audience (AUD) tag
    },
  },
});
