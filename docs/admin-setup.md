# Setting up the admin on Cloudflare

You do every step below yourself in the Cloudflare dashboard. Nothing here needs a password
or key to be shared with anyone. Plan about 30 minutes.

## What changes

- **Pages → Workers.** The site used to be a Cloudflare *Pages* project (`fannybalestrat.pages.dev`).
  The admin needs a small server, and Astro's Cloudflare adapter now only supports Cloudflare *Workers*.
  So the site moves to a Worker. Cloudflare's free plan covers it.
- **Two storage pieces** are added: a **D1 database** (`fannybalestrat`) for text, and an **R2 bucket**
  (`fannybalestrat-media`) for photos and the CV.
- **Off the clock starts empty** on the live site, with "coming soon" placeholders, until you add content
  at `/admin/`. (The sample trips, images and posts you saw locally exist only on your computer.)
- **Cloudflare Access** guards `/admin/`: you sign in with a one-time code sent to your email. Access works on
  a domain you own in Cloudflare, so the admin is usable **once fannybalestrat.com is on Cloudflare**.
  Until then `/admin/` simply answers "Admin is locked", and the public site works normally.

**Suggested order:** buy the domain first (step 1), then do steps 2 to 6 in one sitting.

---

## 1. Put the domain on Cloudflare

1. Buy `fannybalestrat.com`. The simplest place is the dashboard: **Domain Registration → Register Domains**.
   (If you buy it elsewhere, add it in **Websites → Add a domain** and change the nameservers where you bought it.)
2. Wait until the domain shows **Active**.

## 2. Create the Worker from GitHub

1. Merge the `admin` pull request into `main` (after you've reviewed it).
2. **Workers & Pages → Create → Workers → Import a repository**.
3. Pick GitHub, then `FrankJKB/fannybalestrat`.
4. Fill in:
   | Setting | Value |
   | --- | --- |
   | Project name | `fannybalestrat` (must match `worker.name` in `cloudflare.config.ts`) |
   | Production branch | `main` |
   | Build command | `npm run build` |
   | Deploy command | `npx cf deploy --prebuilt` |
5. **Save and deploy.** Watch the build log until it says the deploy succeeded.
6. The D1 database and the R2 bucket are created on this first deploy, using the names in
   `cloudflare.config.ts`. Check they exist under **Storage & Databases → D1** and **R2**.
   If the log says one of them was not found, create it there with exactly that name, then
   **Retry deployment**.
7. Open the `*.workers.dev` address shown on the Worker page: the site should load, with Off the clock empty.
   The tables are created by the site itself on first visit.

## 3. Point the domain at the Worker

1. In the Worker: **Settings → Domains & Routes → Add → Custom domain**.
2. Add `fannybalestrat.com`. Add `www.fannybalestrat.com` too if you want it.
3. After a minute, `https://fannybalestrat.com/en/` shows the site.

## 4. Turn on Cloudflare Access

1. Open **Zero Trust** from the dashboard sidebar. The first time, it asks you to choose a **team name**
   (for example `fanny`, giving `fanny.cloudflareaccess.com`) and a plan: choose **Free**.
   (If it asks for payment details, that's entered by you; the free plan isn't charged.)
2. **Access → Applications → Add an application → Self-hosted.**
3. Fill in:
   | Setting | Value |
   | --- | --- |
   | Application name | `Site admin` |
   | Session duration | `24 hours` (or what you prefer) |
   | Public hostname | domain `fannybalestrat.com`, path `admin` |
4. Add a second public hostname with path `admin` for `www.fannybalestrat.com` if you added www in step 3.
5. **Login methods:** keep **One-time PIN** (a code sent by email).
6. **Policy:** name `Me`, action **Allow**, rule **Include → Emails →** your own email address.
7. Save the application.
8. Open the application again and copy its **Application Audience (AUD) Tag**. On the
   Zero Trust **Settings → Team name and domain**, note your team domain (`<team>.cloudflareaccess.com`).

## 5. Tell the site about Access

The site checks the Access login itself too, so it needs these two values. Neither is a secret
(they appear in every login token), so they live in the code:

In `cloudflare.config.ts`:

```ts
ACCESS_TEAM_DOMAIN: bindings.text("fanny.cloudflareaccess.com"),
ACCESS_AUD: bindings.text("<the AUD tag>"),
```

Commit and push to `main` (or send the two values to Claude and review the change). The Worker redeploys by itself.

## 6. Try it

1. Open `https://fannybalestrat.com/admin/` in a private window.
2. You should see the Cloudflare Access screen. Enter your email, then the code you receive.
3. The admin opens. Add a certification on **Profile**, then check it on the home page.
4. Opening `https://<name>.workers.dev/admin/` (which has no Access screen) should show
   "Admin is locked": that's the second lock doing its job.

## 7. Retire the old Pages project

Once the Worker serves the site: **Workers & Pages → fannybalestrat (Pages) → Settings → Delete project**.
Its builds would fail from now on anyway, since the output is no longer a plain static folder.

---

## Good to know

- **Backups.** D1 keeps 30 days of history (**D1 → fannybalestrat → Time Travel**). R2 has no undo, so keep
  your original photos.
- **Photos are resized in your browser** before upload (max 2400 px, plus a 900 px thumbnail), which also strips
  GPS location data. Each upload gets a random file name.
- **Deleting** a photo removes it from R2 right away; visitors who already viewed it may still have it in
  their browser cache.
- **Preview deployments** (branches other than `main`) use the same database and bucket as the live site.
- **Free plan limits** (Workers 100,000 requests a day, D1 5 GB, R2 10 GB) are far above what this site needs.
