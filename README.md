# ali-aliyevv.github.io

[![Deploy](https://github.com/ali-aliyevv/ali-aliyevv.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/ali-aliyevv/ali-aliyevv.github.io/actions/workflows/deploy.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Astro](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-r187-000000?logo=threedotjs&logoColor=white)
![Tests](https://img.shields.io/badge/tests-30%20passing-6E9F18?logo=vitest&logoColor=white)

Personal portfolio of Ali Aliyev, Data Analyst and Frontend Developer: https://ali-aliyevv.github.io

## Lighthouse

| | Performance | Accessibility | Best Practices | SEO |
|---|:-:|:-:|:-:|:-:|
| Desktop | 98 | 97 | 100 | 100 |
| Mobile | 89 | 97 | 100 | 100 |

Measured on the live site with Lighthouse 13.9.1 on 2026-12-21: median of 5 mobile and 3 desktop runs. Largest Contentful Paint is 0.6 s on desktop and 1.8 s on mobile, with no layout shift on mobile.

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
