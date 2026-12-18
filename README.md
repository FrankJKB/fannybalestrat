# fannybalestrat.com

Personal site of Fanny Balestrat, built with [Astro](https://astro.build) and Tailwind CSS, hosted on Cloudflare Workers.

- English at `/en/` (default) and French at `/fr/`; `/` redirects to `/en/`.
- Light and dark themes (follows the system setting until you pick one).
- An admin at `/admin/` to add photos, posts and profile details, locked behind Cloudflare Access.

## Run it

```sh
npm install
npm run dev      # http://localhost:4321, admin at http://localhost:4321/admin/
npm run build    # production build in .cloudflare/output/
```

Locally the admin needs no login and starts with sample content. The database and photos you add
locally are kept on your computer only (in `.wrangler/`, or in the folder named by `CF_STATE_DIR`
if the project path is very long on Windows).

Deploying and the one-time Cloudflare setup are described in [docs/admin-setup.md](docs/admin-setup.md).

## Where things live

Edited at **/admin/** (stored in Cloudflare D1, photos and files in R2):

| What | Admin page |
| --- | --- |
| Portrait, CV (PDF), Credly and Amazon links, certifications | Profile |
| Blog posts (Markdown, EN and FR, drafts) | Writing |
| Sci-fi images and their descriptions | SciFi Visions |
| Drawings and their optional descriptions | Drawings |
| RAM trips (title, dates, intro) and their photos, captions, cover | RAM trips |
| Cover photos for the Off the clock rooms and the book | Room covers |
| Woodworking pieces, their photos (any number) and main photo | Woodworking |

Edited in the code:

| What | File |
| --- | --- |
| Name and LinkedIn link | `src/site.config.ts` |
| All interface text, EN and FR (intro, bio, menu…) | `src/i18n/ui.ts` |
| Skills | `src/pages/[lang]/index.astro` |
| Projects (one file per project and language) | `src/content/projects/en/*.md`, `src/content/projects/fr/*.md` |
| Project screenshots | `src/assets/projects/` |
| Colours, fonts, layout | `src/styles/global.css` |
| Database tables | `src/server/schema.ts` |
| Sample content used only by `npm run dev` | `src/server/sample/` |

Work and the project pages are built once at deploy time. Home and Off the clock are rendered on each
visit, so admin changes appear right away.
