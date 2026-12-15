# fannybalestrat.com

Personal site of Fanny Balestrat, built with [Astro](https://astro.build) and Tailwind CSS, hosted on Cloudflare Pages.

- English at `/en/` (default) and French at `/fr/`; `/` redirects to `/en/`.
- Light and dark themes (follows the system setting until you pick one).

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

Cloudflare Pages settings: build command `npm run build`, output folder `dist`.

## Where things live

| What | File |
| --- | --- |
| LinkedIn, Credly, book and CV links | `src/site.config.ts` (empty = "coming soon") |
| All interface text, EN and FR (intro, bio, menu…) | `src/i18n/ui.ts` |
| Skills and portrait | `src/pages/[lang]/index.astro` |
| Projects (one file per project and language) | `src/content/projects/en/*.md`, `src/content/projects/fr/*.md` |
| Project screenshots | `src/assets/projects/` |
| Blog posts | `src/content/writing/en/*.md`, `src/content/writing/fr/*.md` |
| RAM trips and photos | `src/data/trips.json` |
| Sci-fi visions | `src/data/visions.json` |
| Woodworking pieces | `src/data/woodworking.json` |
| Certifications | `src/data/certifications.json` |
| Colours, fonts, layout | `src/styles/global.css` |

Photos that have no `src` yet show a soft gradient placeholder.
To link the English and French versions of a blog post, give both the same `translation:` value.

Everything under Off the clock is placeholder content for now. A separate admin (Cloudflare D1 + R2,
protected by Cloudflare Access) will let photos and posts be added from the site itself.
