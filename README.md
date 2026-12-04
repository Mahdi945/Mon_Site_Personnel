# Mehdi Bey · Portfolio

Personal portfolio of **Mehdi Bey**, full-stack developer and Data Science master's student at Hochschule Anhalt.
A single-page Angular app in 6 languages (EN · DE · FR · ES · TR · AR with RTL), with light/dark mode, a live GitHub
analytics panel, a data-science case study, and a contact form that delivers to my inbox.

**Live:** https://mahdibey-mahdis-projects-ccd0dc12.vercel.app

## Sections

| Anchor | Content |
| --- | --- |
| `#home` | Hero, typed roles, key figures, CV download in the current language |
| `#about` | Profile, quick facts, language levels, interests |
| `#skills` | Tech stack grouped by Data/ML, Frontend, Backend, Databases, Tools |
| `#experience` | Work and education timeline |
| `#certificates` | DataCamp Associate Data Scientist, telc Deutsch B2, Bachelor (PDFs in `public/certificates`, personal data redacted) |
| `#projects` | Filterable project grid (Data & AI / Full-Stack & ERP / IoT) |
| `#case-study` | PAR Predictor deep dive: XGBoost nowcasting (35% → ~8% nRMSE) |
| `#github` | Live stats computed in the browser from the GitHub REST API |
| `#contact` | Contact form (FormSubmit) + direct channels |

Shareable links: `?lang=de`, `?lang=fr`, … preselect the language, `?theme=light` the theme,
and `#projects` etc. jump straight to a section, e.g. `https://mahdibey-mahdis-projects-ccd0dc12.vercel.app/?lang=de#projects`.

## Development

```bash
npm install
npm start          # http://localhost:4200
npm run build      # production build -> dist/mahdi-portfolio/browser
```

## Where to change things

| What | File |
| --- | --- |
| Links, dates, tech stacks, project images | `src/app/data/portfolio.data.ts` |
| All texts (one file per language) | `public/assets/i18n/<lang>.json` |
| Colours, fonts, spacing | `src/styles.css` (design tokens at the top) |
| Project screenshots | `public/assets/img/projects/` |

Adding a project: add an entry to `PROJECTS` in `portfolio.data.ts` and a `PROJECTS.ITEMS.<ID>` block
(`TITLE`, `DESC`) to **each** language file.

## CV (PDF, 6 languages)

The CV PDFs in `public/assets/cv/` are generated from the same translation files as the website,
so the CV and the site never drift apart:

```bash
python tools/cv/build_cv.py          # all languages
python tools/cv/build_cv.py de en    # only some
```

Requires Python 3 and Google Chrome or Microsoft Edge (used headless to print the PDF).
CV-only texts (section titles, profile summary) are in `CV_TEXT` inside the script.

## Contact form

Messages are sent through [FormSubmit](https://formsubmit.co) to `mahdibeyy@gmail.com`; no backend or API key is needed.
**The very first submission from the live site triggers a one-time activation email**. Click the link in it once and
every following message is delivered. The endpoint is `CONTACT_ENDPOINT` in `portfolio.data.ts`.

## Deployment

Deployed on Vercel. `vercel.json` sets the build output and redirects the old routes (`/home`, `/about`,
`/contact`) and the old CV URL (`/assets/Mehdi_Bey_CV.pdf`) to their new locations.
