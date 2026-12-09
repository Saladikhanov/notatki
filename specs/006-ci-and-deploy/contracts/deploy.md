# Contract: hosting and domain

**Every step here needs the owner's explicit approval at that moment** (FR-007). Nothing is connected before that.

| Item | Value |
|---|---|
| host | Vercel, Git integration to `Saladikhanov/notatki`; static Astro, no adapter, no build override |
| production branch | `main`; each merge is a production deployment |
| previews | each pull request gets a preview; Vercel sends `X-Robots-Tag: noindex` on it; page canonicals still say `https://notatki.dev` |
| production domain | `notatki.dev` (apex) |
| `www` | `www.notatki.dev` added with a redirect to the apex, path kept |
| `http` | redirected to HTTPS by Vercel |
| DNS | stays on Cloudflare, DNS only (grey cloud); the records are the ones Vercel shows for the project at that moment |
| `vercel.json` | `{ "trailingSlash": true }` so `/about` answers 308 to `/about/`; `/rss.xml` and `/sitemap.xml` are unaffected |
| site address | `PUBLIC_SITE_URL` is not set in Vercel; the default `https://notatki.dev` applies to production and previews |
| secrets | none for Vercel |

Checks after the first production deploy: `curl -I` for `https://notatki.dev/`, `https://www.notatki.dev/about/`, `http://notatki.dev/`, `https://notatki.dev/about`, `https://notatki.dev/rss.xml`, `https://notatki.dev/sitemap.xml`, `https://notatki.dev/robots.txt`; a preview URL for the `X-Robots-Tag` header; `grep` the served home page for `localhost`.
