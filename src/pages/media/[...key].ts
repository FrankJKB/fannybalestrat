import type { APIRoute } from "astro";
import { media } from "../../server/db";

export const prerender = false;

/**
 * Serves uploaded photos and files from R2, e.g. /media/ram/<random id>.webp.
 * File names are random and never reused, so browsers may cache them forever.
 */
export const GET: APIRoute = async ({ params }) => {
  const key = params.key ?? "";
  if (!/^[a-z]+\/[0-9a-f-]{36}\.[a-z0-9]+$/.test(key)) return new Response("Not found", { status: 404 });
  const obj = await media().get(key);
  if (!obj) return new Response("Not found", { status: 404 });
  return new Response(obj.body, {
    headers: {
      "Content-Type": obj.httpMetadata?.contentType ?? "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
      ETag: obj.httpEtag,
      "X-Content-Type-Options": "nosniff",
      ...(key.endsWith(".pdf") ? { "Content-Disposition": 'inline; filename="Fanny-Balestrat-CV.pdf"' } : {}),
    },
  });
};
