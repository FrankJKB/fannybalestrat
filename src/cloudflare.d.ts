/** Cloudflare's runtime module. The bindings are typed where they're used (src/server/db.ts). */
declare module "cloudflare:workers" {
  export const env: Record<string, unknown>;
}
