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
       * Cloudflare Access, which guards /admin. Values from the Zero Trust dashboard
       * (see docs/admin-setup.md). If either is empty, /admin refuses every request.
       */
      ACCESS_TEAM_DOMAIN: bindings.text("wandering-shape-f5fd.cloudflareaccess.com"),
      ACCESS_AUD: bindings.text("e5d240aa1f88874ed9ad9435051f1142e62da004426b6db60ac0cb31a4757b81"), // Application Audience (AUD) tag
    },
  },
});
