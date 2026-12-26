# rodrigobrasil.dev.br

Personal site of Rodrigo Brasil, full stack developer in Brasília, Brazil.
English at [rodrigobrasil.dev.br](https://rodrigobrasil.dev.br/), Brazilian Portuguese at [/pt/](https://rodrigobrasil.dev.br/pt/).

![Home page of the site](docs/preview.webp)

## Stack

- React 18 and Vite, plain CSS, no other runtime dependencies
- Both pages are prerendered to static HTML at build time and hydrated in the browser
- The contact form posts to the EmailJS REST API
- Hosted on Vercel

## Run it

```sh
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Builds the site and writes `dist/index.html` and `dist/pt/index.html` |
| `npm run preview` | Serves the last build (`npm run serve` does the same) |
| `npm run lint` | ESLint |

## Environment variables

The contact form needs three EmailJS values. Put them in `.env.local` for local work and in the Vercel project settings for production. They are read at build time.

| Variable | Value |
| --- | --- |
| `VITE_APP_SERVICE` | EmailJS service ID |
| `VITE_APP_TEMPLATE_ID` | EmailJS template ID |
| `VITE_APP_USER_ID` | EmailJS public key |

The template receives `name`, `email`, `subject` and `message`. Without the variables the site still works, but the form shows its failure message and the email address.

## Edit the content

| What | Where |
| --- | --- |
| Page text, English | `src/content/en.js` |
| Page text, Portuguese | `src/content/pt.js` |
| Email, profile and CV links | `src/content/links.js` |
| Page titles, descriptions and structured data | `src/seo/head.js` |
| CV text | `cv/cv.en.html` and `cv/cv.pt.html` |

`en.js` and `pt.js` must keep the same keys, the same ids and the same number of items. The CV and the structured data repeat some facts from the page, such as job dates, so update them together.

## Regenerate files

The generated files are committed, so a normal build does not need these tools.

| Command | Output | Needs |
| --- | --- | --- |
| `npm run cv` | `public/rodrigo-brasil-cv.pdf` and `public/rodrigo-brasil-cv-pt.pdf` | Playwright with Chromium |
| `npm run og` | Social images and raster icons in `public/` | Playwright with Chromium |
| `npm run images` | Photo and screenshots in `src/assets/img/` | ImageMagick and the full git history |
| `npm run images -- photo` | Only the photo | ImageMagick |

To change the photo, replace `src/assets/photo.jpg`, set `photo_crop` at the top of `scripts/build-images.sh` and run `npm run images -- photo`.

Playwright is not a project dependency. Install it globally with `npm i -g playwright` and `npx playwright install chromium`, and set `NODE_PATH` to the output of `npm root -g` if Node does not find it.

## Tests

```sh
npm run build
npm test          # content, head tags and built HTML
npm run test:e2e  # browser tests, needs Playwright
```

The browser tests intercept every request to EmailJS, so they never send an email.

## Design

Four neutral tones (Paper, Stone, Slate and Graphite) in light and dark, following the system setting. The colours are in `src/styles/base.css` and the layout is in `src/styles/site.css`.

The page is built as solid layers under one light, from the top left. `src/styles/depth.css` holds the elevation: `.raised` and `.raised--high` for panels, `.slab` for the thick blocks, the 3D scene at the top and the diagram of the case study. The drawings are CSS and illustrative, not product screens.

Movement is in `src/styles/motion.css`: mostly transforms and opacity, and none of it with reduced motion. Two small scripts help it: `Layers.jsx` turns the scene towards the mouse, and `CaseStudy.jsx` plays the diagram once when it is seen.

## Font

Geist, under the SIL Open Font License. The licence file sits next to the font files, in `src/assets/fonts/` and `cv/fonts/`.
