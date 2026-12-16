import { defineMiddleware } from "astro:middleware";
import { createRemoteJWKSet, jwtVerify } from "jose";

/**
 * Guards /admin.
 *
 * Cloudflare Access sits in front of /admin and asks for your login (see docs/admin-setup.md).
 * As a second lock, every admin request is also checked here: Access adds a signed token
 * (Cf-Access-Jwt-Assertion) and we verify its signature, issuer and audience. If Access were
 * ever switched off or misconfigured, /admin answers 403 instead of opening up.
 *
 * On your own computer (`npm run dev`) the check is skipped.
 */
const isAdmin = (path: string) => path === "/admin" || path.startsWith("/admin/");
let jwks: { team: string; set: ReturnType<typeof createRemoteJWKSet> } | null = null;

async function verifyAccess(request: Request) {
  const { env } = (await import("cloudflare:workers")) as unknown as { env: Record<string, string | undefined> };
  const team = (env.ACCESS_TEAM_DOMAIN ?? "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const aud = env.ACCESS_AUD ?? "";
  if (!team || !aud) return "Admin is locked: ACCESS_TEAM_DOMAIN and ACCESS_AUD are not set.";
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return "Admin is locked: no Cloudflare Access login.";
  if (jwks?.team !== team) jwks = { team, set: createRemoteJWKSet(new URL(`https://${team}/cdn-cgi/access/certs`)) };
  try {
    await jwtVerify(token, jwks.set, { issuer: `https://${team}`, audience: aud });
    return null;
  } catch {
    return "Admin is locked: the Cloudflare Access login could not be verified.";
  }
}

export const onRequest = defineMiddleware(async (context, next) => {
  if (!isAdmin(context.url.pathname)) return next();

  if (!import.meta.env.DEV) {
    const problem = await verifyAccess(context.request);
    if (problem) return new Response(problem, { status: 403, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }

  const response = await next();
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Referrer-Policy", "same-origin");
  return response;
});
