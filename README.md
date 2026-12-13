# My First Car

Helps new drivers (around 18) in Europe and the US choose a safe used first car. Plain HTML, CSS and JavaScript, no dependencies. English, German, French, Spanish, Finnish and Persian; each has its own page (`/`, `/de/`, …).

```bash
npm start        # build and serve http://localhost:5173
npm run build    # static site in _site/
npm run share-images   # link preview images and icon (macOS + Chrome)
npm test
npm run photos   # downloads missing photos from Wikimedia Commons
```

- Cars: `js/data/cars-us.js`, `js/data/cars-eu.js`
- Filtering and scoring: `js/engine.js`
- Text: `js/i18n/` (register a new language in `js/i18n/index.js`)
- Photos: `img/`, credits in `js/data/photos.js`. After adding one, check it by eye with `scripts/contact-sheet.sh out.png`.

## Data sources (checked December 2026)

- US: IIHS & Consumer Reports teen vehicle list, May 2026 (a selection). Re-check every May.
- Europe: Euro NCAP ratings (euroncap.com, Wikipedia); ADAC breakdown statistics 2026.
- Italy novice limit: art. 117 Codice della Strada (aci.gov.it).
- **European prices and typical kW / kerb weights are approximate** and need checking before a public launch.

Before publishing: review the IIHS terms of use for reusing their list and prices.

## Publishing (GitHub Pages)

1. Push this folder to a repository named `My-First-Car`, branch `main`.
2. Settings → Pages → Source: **GitHub Actions**.
3. Add the site in Google Search Console and submit `sitemap.xml` (put the verification file in `public/`).

The page shell is `src/template.html`; `scripts/build-site.mjs` writes one page per language with title,
description, canonical, hreflang, Open Graph and JSON-LD. A local build assumes
`https://aminsajedii.github.io/My-First-Car/`; set `SITE_URL` for another address.
