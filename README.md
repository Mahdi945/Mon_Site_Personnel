<div align="center">

# Mehdi Bey · Portfolio

**Full-stack developer (Angular · NestJS · Node.js) and Data Science master's student at Hochschule Anhalt**

[![Live site](https://img.shields.io/badge/Live-mahdibey--portfolio.vercel.app-ff4f9a?style=for-the-badge&logo=vercel&logoColor=white)](https://mahdibey-portfolio.vercel.app)
[![CV](https://img.shields.io/badge/CV-PDF_in_6_languages-9b6bff?style=for-the-badge&logo=adobeacrobatreader&logoColor=white)](https://mahdibey-portfolio.vercel.app/assets/cv/Mehdi_Bey_CV_EN.pdf)

![Angular](https://img.shields.io/badge/Angular_18-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Signals](https://img.shields.io/badge/Signals_%26_control_flow-ff7a50)
![i18n](https://img.shields.io/badge/i18n-EN_·_DE_·_FR_·_ES_·_TR_·_AR-ffc83d)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)

<a href="https://mahdibey-portfolio.vercel.app"><img src="docs/screenshots/hero-dark.webp" alt="Portfolio hero section in dark mode" width="100%"></a>

</div>

## About this project

A single-page portfolio that shows who I am, what I build and how I work: from production ERP systems to machine-learning
models. Everything is hand-built with Angular: no UI kit and no template. It runs in six languages, including
Arabic in right-to-left layout, in light and dark mode, and stays fast on a phone.

**👉 Visit it: [mahdibey-portfolio.vercel.app](https://mahdibey-portfolio.vercel.app)**. Add `?lang=de`, `?lang=fr`,
`?lang=ar` … to open it in another language, or `#projects` to jump straight to my work.

## Screenshots

| Projects | Data-science case study |
| --- | --- |
| <img src="docs/screenshots/projects.webp" alt="Filterable project grid"> | <img src="docs/screenshots/case-study.webp" alt="PAR Predictor case study with model results"> |
| **Light mode · German** | **Experience timeline** |
| <img src="docs/screenshots/hero-light-de.webp" alt="Hero in light mode, German"> | <img src="docs/screenshots/experience.webp" alt="Work and education timeline"> |

<p align="center">
  <img src="docs/screenshots/mobile-ar.webp" alt="Mobile view in Arabic (right-to-left)" width="260"><br>
  <sub>Mobile, Arabic, right-to-left</sub>
</p>

## Highlights

- **6 languages, one source of truth.** All texts live in `public/assets/i18n/*.json`; Arabic switches the whole
  layout to RTL. Dates are localised with the browser's `Intl` API.
- **Live GitHub analytics.** Repositories, languages (donut chart) and recent activity are computed in the browser
  from the GitHub REST API and cached per session.
- **Data-science case study.** The PAR Predictor, an XGBoost nowcasting model that cuts the error from 35 % to ~8 %
  nRMSE, explained step by step with its results.
- **CV generated from the website.** A Python script builds the CV PDF in all six languages from the same
  translation files, so the CV and the site never drift apart.
- **Working contact form without a backend.** Messages go through [FormSubmit](https://formsubmit.co) straight to my
  inbox, with a honeypot against bots and a timeout so it never hangs.
- **Small touches.** Animated "MB" logo drawn as one stroke, a typed terminal-style intro, a neural-network canvas
  background, scroll-spy navigation, a reading-progress bar and count-up statistics.

## Quality

| | |
| --- | --- |
| **Performance** | ~95 kB initial transfer. Animations run outside Angular's change detection and pause when off-screen or in a background tab; non-critical icon CSS loads without blocking the first paint; hashed bundles are cached for a year. |
| **Accessibility** | Keyboard navigation with skip link and visible focus, semantic landmarks, valid ARIA on menus and filters, screen-reader text for animated content, `prefers-reduced-motion` respected everywhere. |
| **Security** | Strict Content-Security-Policy (inline script allowed only by its SHA-256 hash), Subresource Integrity on CDN stylesheets, `nosniff`, no framing, restrictive referrer and permissions policies. Scanned certificates are published only with personal data redacted. |
| **SEO** | Per-language title, description and canonical URL, `hreflang` alternates, `sitemap.xml` and `robots.txt`, Open Graph / Twitter cards and schema.org `Person` + `WebSite` structured data. |

## Tech stack

**Frontend:** Angular 18 (NgModule, signals, `@if` / `@for` / `@switch`, `inject()`), TypeScript (strict), RxJS,
Reactive Forms, ngx-translate · **Styling:** hand-written CSS with design tokens (custom properties), light/dark themes ·
**Tooling:** Angular CLI (esbuild), Python + headless Chrome for the CV · **Hosting:** Vercel

## Run it locally

```bash
npm install
npm start           # dev server on http://localhost:4200
npm run build       # production build -> dist/mahdi-portfolio/browser
```

Requires Node.js 26 (see `engines` in `package.json`).

## Project structure

| What | Where |
| --- | --- |
| Links, dates, tech stacks, projects, certificates | `src/app/data/portfolio.data.ts` |
| All texts (one file per language) | `public/assets/i18n/<lang>.json` |
| Sections (one component each) | `src/app/sections/` |
| Shared directive, pipe and components | `src/app/shared/` |
| Language, theme and SEO state | `src/app/core/` |
| Design tokens (colours, fonts, radius) | top of `src/styles.css` |
| SEO tags, structured data, theme pre-boot script | `src/index.html` |
| Headers (CSP, caching), redirects | `vercel.json` |
| CV generator | `tools/cv/build_cv.py` |

**Add a project:** add an entry to `PROJECTS` in `portfolio.data.ts` and a `PROJECTS.ITEMS.<ID>` block
(`TITLE`, `DESC`) to each of the six language files.

## CV in 6 languages

```bash
python tools/cv/build_cv.py          # all languages -> public/assets/cv/Mehdi_Bey_CV_<LANG>.pdf
python tools/cv/build_cv.py de en    # only some
```

Requires Python 3 and Google Chrome or Microsoft Edge (used headless to print the PDF).

## Deployment

Every push to `main` is built and deployed automatically by Vercel (GitHub integration); other branches get a
preview URL. `npm run build` first runs `tools/csp-hash.js`, which stops the build if the inline theme script in
`src/index.html` was changed without updating its hash in the Content-Security-Policy
(`node tools/csp-hash.js --fix` updates it).

## Contact

**Mehdi Bey** · Köthen (Anhalt), Germany · open to freelance opportunities and projects<br>
[Portfolio](https://mahdibey-portfolio.vercel.app) · [LinkedIn](https://www.linkedin.com/in/mahdi-bey45/) ·
[Xing](https://www.xing.com/profile/Mahdi_Bey) · [GitHub](https://github.com/Mahdi945) · mahdibeyy@gmail.com

<sub>© Mehdi Bey. The code is public to show how the site is built; the texts, photos and CV are personal content.</sub>
