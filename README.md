# ali-aliyevv.github.io

Personal portfolio of Ali Aliyev, Data Analyst and Frontend Developer: https://ali-aliyevv.github.io

## Stack

- [Astro](https://astro.build) 7 builds a static page: the markup is rendered at build time, with no framework runtime in the browser.
- TypeScript (strict) for all client code, split into small modules.
- [three.js](https://threejs.org) draws the particle field. It is loaded on demand, after the page is already interactive.
- English and Azerbaijani texts live in typed dictionaries, and a test checks that both languages cover every text.
- [Vitest](https://vitest.dev) covers the MagCool Pro model, the assistant's intent matching and the dictionaries.

## Structure

```
src/
  pages/index.astro       the page
  layouts/Base.astro      <head>: meta tags, fonts, global styles
  components/             sections, project cards and their animated visuals, overlays
  styles/                 CSS, one file per part, imported by global.css
  data/                   profile, projects, experience, skills, education (shared by the page,
                          the terminal, the one-page CV and the assistant)
  i18n/                   English and Azerbaijani texts
  scripts/
    main.ts               start-up order and the frame loop
    core/                 DOM helpers, environment, language lookups, overlay registry
    fx/                   particle field, cursor, scroll effects, hyperspace
    features/             navigation, hero, sound, command palette, terminal, weather,
                          case study, tour, CV, keyboard shortcuts, language, assistant
public/                   photo, Open Graph image, CV (PDF), favicon
tests/                    unit tests
```

## Development

Requires Node.js 22.23.4 or newer.

```sh
npm install
npm run dev       # http://localhost:4321
npm run check     # type check (astro check)
npm test          # unit tests
npm run build     # static site in dist/
npm run verify    # all three
```

## Deployment

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): type check, tests, build, then deploy to GitHub Pages. In the repository settings, Pages must use **GitHub Actions** as its source.

## License

© 2026 Ali Aliyev. All rights reserved. See [LICENSE](LICENSE).
