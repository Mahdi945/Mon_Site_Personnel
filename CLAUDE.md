# Mehdi Bey · Portfolio

Single-page portfolio (Angular 18) in 6 languages, deployed on Vercel from `main`:
https://mahdibey-portfolio.vercel.app

## Commands

```bash
npx ng serve --port 4300           # dev server; port 4200 is usually taken by another local project, don't kill it
npm run build                      # production build -> dist/mahdi-portfolio/browser (must pass before committing)
python tools/cv/build_cv.py        # regenerate all 6 CV PDFs (needs Chrome or Edge); add "de en" for only some
node tools/csp-hash.js --fix       # after editing the inline theme <script> in src/index.html (build fails otherwise)
```

Vercel builds with Node 26 (`engines` in `package.json`; the project's old 20.x setting is discontinued).
The Content-Security-Policy is in `vercel.json`: a new external script, font, stylesheet or API host must be added there.
Anything in `public/` is deployed and downloadable, linked or not: never put unredacted documents there
(originals live in the git-ignored `private/`).

There are no unit tests; check changes in the browser (dark + light theme, one RTL language, mobile width).

## Git rules

- Commit only. Never push this repo: the owner pushes and merges himself (pushing `main` deploys the live site).
- Work on a branch, not on `main`.

## Where things live

| What | Where |
| --- | --- |
| Links, dates, tech stacks, projects, certificates (language independent) | `src/app/data/portfolio.data.ts` |
| All texts | `public/assets/i18n/{en,de,fr,es,tr,ar}.json` |
| Sections (one component each) | `src/app/sections/` |
| Shared directive/pipe/components (reveal, count-up, monthYear, neural background, animated logo) | `src/app/shared/` |
| Language + theme state (signals, `?lang=` / `?theme=` URL params) | `src/app/core/` |
| Design tokens (colours, fonts, radius) | top of `src/styles.css` |
| Project screenshots / covers | `public/assets/img/projects/` |
| Generated CVs | `public/assets/cv/Mehdi_Bey_CV_<LANG>.pdf` |
| Certificate PDFs | `public/certificates/` |
| SEO, JSON-LD, theme pre-boot script | `src/index.html` |
| Build output dir, redirects, cache headers | `vercel.json` |
| Visitor tracking (client) | `src/app/core/analytics.service.ts` |
| Visitor dashboard `/mahdenstats` | `src/app/stats/` (bootstrapped by `src/main.ts` on that path) |
| Serverless functions (stats) | `api/collect.mjs`, `api/stats.mjs`, `api/_lib/shared.mjs` |

## Conventions

- NgModule app (`app.module.ts`, components are not standalone). Declare every new component there; the only exception is the private dashboard, which `main.ts` bootstraps from its own `StatsModule` so it stays out of the portfolio bundle.
- Use signals, `inject()`, and the `@if` / `@for` / `@switch` control flow.
- Colours only through CSS variables (`--accent`, `--accent-2`, `--accent-3`, `--sun`, `--gradient`, `--gradient-btn`, `--on-accent`, …). No hard-coded hex values in components. Palette: coral `#ff7a50`, pink `#ff4f9a`, violet `#9b6bff`, sun `#ffc83d`.
- Every section needs a `section-head` with kicker/title/sub and `appReveal` on revealed elements.
- Respect `prefers-reduced-motion` for any new animation.

## Changing content

- **Text change:** edit the same key in all 6 JSON files. The key sets must stay identical (German uses formal "Sie"; Arabic is RTL).
- **New project:** add an entry to `PROJECTS` in `portfolio.data.ts` and a `PROJECTS.ITEMS.<ID>` block (`TITLE`, `DESC`) to each language file. If it belongs on the CV, also add it to `PROJECTS` in `tools/cv/build_cv.py`.
- **Links** (email, GitHub, LinkedIn, Xing) are defined in `PROFILE` (site) and `PERSON` (CV script); change both, plus `sameAs` in `src/index.html`.

## CV generator (`tools/cv/build_cv.py`)

- Reads the same i18n JSON as the site; CV-only texts are in `CV_TEXT` inside the script.
- Regenerate all 6 PDFs after any change to experience, projects, skills, certificates or contact data.
- Every CV must stay exactly 2 pages, with the header fully visible. Check page count after building; German and French are the longest.
- The portfolio link on the CV is a translated "My Portfolio" label pointing to the Vercel URL (not `mahdibey.tech`, which is not working).

## Visitor statistics

- Cookieless, self-built: `AnalyticsService` sends events with `sendBeacon` to `/api/collect` (Vercel function) which writes to Neon Postgres (`DATABASE_URL`, table `events`, created on first use, rows older than 400 days deleted). No IP is stored; a visitor is an HMAC of IP + user agent + Berlin date, keyed with the env var `VISITOR_SALT` (random, at least 32 characters; without it nothing is stored), so it changes daily.
- Only the hosts in `TRACKED_HOSTS` are counted (listed in both `analytics.service.ts` and `api/_lib/shared.mjs`); previews and localhost are not.
- Dashboard: `/mahdenstats`, English only, password = env var `STATS_PASSWORD` on Vercel (at least 20 characters, otherwise every login is refused; there is no rate limit, so it must be long and random). "Days" are whole Berlin calendar days including today. It must never be linked from the site, the sitemap or `robots.txt`. Logging in turns off counting for that browser.
- New tracked action: add the name to `EventName` (client), `EVENTS` (server, with max label length) and a line in `StatsComponent.describe()` / `actions`.
- `ng serve` has no `/api`; test the functions with `vercel dev` or on a preview deployment.

## Content rules

- **TRX 2.0 (Trasenix)** is the owner's current work. Describe it only in public-safe, high-level terms: no internal names, people, figures or architecture details.
- **Certificates:** any scan that is linked on the site must have personal data (birth date, birthplace, ID / participant numbers, QR codes) redacted first.
- **Ziwena** (personal AI agent): describe only the technology, never the personal content from its README.
- Contact form posts to FormSubmit (`CONTACT_ENDPOINT`); there is no backend and no API key.
