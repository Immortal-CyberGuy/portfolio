# Shubham Garg · Portfolio

An interactive portfolio with a real-time exploded model, three engineering case studies, a recruiter overview and a one-page printable résumé. Each route has its own generated HTML. The drawing, project navigation and short experiments use the same public project data.

[Verification](TESTING.md) · [Attribution](ATTRIBUTION.md)

## Run locally

Use Node 24 LTS and npm from the root of this repository.

```sh
npm ci
npm run dev
```

Vite prints the local URL. For the fully pre-rendered experience use `npm run build` followed by `npm run preview`. Use an HTTP server instead of opening files directly. There are no required API keys or paid services.

## Explore

| Path | What to try |
| --- | --- |
| `/` | Drag the three-layer model, select a layer, or use the arrow buttons and project link. Static view turns off WebGL. |
| `/recruiter` | Read the work without the renderer, look up skills and download the PDF. |
| `/work/devsnap` | Select the date and headline to compare a shared color variable. |
| `/work/legalsetu` | Compare a sample term in English and Hindi. |
| `/experience/gydexp` | Change a guest request and compare guest and staff perspectives. |
| `/resume` | Review the public contact links and print the HTML version. |

## Content and artwork

- Edit approved claims, skill links, milestones and the local answer index in `src/content.ts`. The page composition, career strip and résumé copy live in `src/App.tsx`. Keep personal source documents out of `public`.
- `src/scene.ts` builds the models, silkscreen textures, lighting and pointer selection on demand. `src/Exhibit.tsx` manages stills, motion preferences and recovery. `src/Demo.tsx` contains illustrative examples using local data. The questions panel searches known facts locally. It sends no prompts to an external service.
- Run `node scripts/posters.mjs` after changing the scene. Run `npm run build` then `npm run assets` after a résumé or hero change. The latter writes the PDF and social image to both public and dist. Review the result before releasing.
- Chromium or installed Chrome is needed for rendering and browser checks. If neither is present, install the Playwright browser with `npx playwright install chromium`.
- Run `npm run lint`, `npm test`, `npm run build`, `node tests/static.mjs`, `npm run test:e2e`, `node tests/recovery.mjs`, then `node tests/performance.mjs`. Reports and screenshots go to `test-results`. See [testing notes](TESTING.md).

## Static hosting

Use this folder as the project root. Run `npm run build` and serve only `dist`. The included Vercel configuration specifies output, clean URLs, cache and browser headers. Other hosts should resolve clean routes to their respective directory index and use `404.html` for missing paths.

Set `SITE_URL` to the final HTTPS origin at build time for canonical URLs, absolute social image links and a sitemap. The build also recognizes `VERCEL_PROJECT_PRODUCTION_URL`. Without an origin it omits the canonical and sitemap.
