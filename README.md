# The Immortal Realm · Shubham Garg

A playable portfolio in React, TypeScript, Three.js and GLSL. The public professional pages are pre-rendered. The immersive route loads the renderer on demand, supports touch and keyboard input, and keeps audio off until requested.

[Verification](TESTING.md) · [Asset credits](ATTRIBUTION.md) · [Sky artwork](SKY-ART.md)

## Run locally

Use Node 24 and npm in this directory.

```sh
npm ci
npm run dev
```

For production-style routing and the JavaScript-free alternative, run `npm run build` and `npm run preview`. Open the local HTTP address printed by Vite. No API keys or external runtime services are required.

## Explore the Realm

Select the floating monument or **Enter the Realm**. The monument opens into the Forge. The violet portal goes back one room and the amber portal advances. Each doorway also has a labeled control. The compass opens the full map.

| Control | Action |
| --- | --- |
| Arrow keys, A and D, or horizontal swipe | Select a different artifact or node |
| Enter or select the foreground object | Inspect a project, read an inscription or trace a node |
| Drag during inspection | Turn the object |
| W and S or Page Down and Page Up | Travel through the next or previous portal |
| M | Open the map |
| Escape | Leave an inscription or close the map |
| Pause | Freeze idle motion and skip camera flights |
| Recruiter view | Open the professional overview without WebGL |

The Forge presents DevSnap, LegalSetu and HunarSetu. The Chamber presents five competition results in three exhibits, including a three-event summer series with original photographs. The Nexus is a conceptual map of related GydeXP services. It illustrates engineering choices without exposing employer data. The Codex links technologies to their uses. The Oracle retrieves matching portfolio facts locally and offers a source with each answer. The Final Horizon links to professional profiles and the résumé.

For direct access to the professional material, open the summer series at `/recruiter#summer2025`, the repository notes at `/recruiter#github`, or the two hotel simulations at `/experience/gydexp#demo` and `/experience/gydexp#deposits`.

## Other routes

| Path | Contents |
| --- | --- |
| `/recruiter` | Searchable work, repository notes, event photos, education, profile links and PDF |
| `/work/devsnap` | Design handoff example and team submission |
| `/work/legalsetu` | English and Hindi sample clauses and versioned sources |
| `/experience/gydexp` | Hotel email, staff review and two-property booking examples |
| `/resume` | Printable résumé with public professional links |

## Maintenance

- Edit professional facts in `src/content.ts` and the chapter-specific interpretation in `src/realm/atlas.ts`. Keep personal source documents outside the public directory.
- The renderer in `src/realm/world.ts` owns one WebGL context. Rooms are created on first visit. The code in `monument.ts`, `ruins.ts`, `architecture.ts`, `relics.ts` and `constellations.ts` builds the interactive geometry. Sky and gate shaders live in `sky.ts` and `cosmos.ts`. The world clock, camera and adaptive pixel density respond to motion preferences.
- `src/realm/Realm.tsx` handles navigation, inspection, accessible controls and recovery. `Oracle.tsx` contains the local question interface. `sound.ts` synthesizes the soundscape in Web Audio.
- `src/scene.ts` and `src/Exhibit.tsx` power the separate professional case-study diagrams. Run `node scripts/posters.mjs` after changing them. Run `npm run assets` to regenerate the résumé, crest and social artwork. Use `npm run assets -- --realm-only` to keep the PDF unchanged.
- Browser scripts require Playwright Chromium or an installed Chrome. Install with `npx playwright install chromium` if needed.

## Hosting

Build with `npm run build` and serve only `dist`. Preserve directory index routing and use `404.html` for missing paths. The Vercel configuration specifies clean URLs, browser headers and asset caching. Set `SITE_URL` at build time for absolute social and canonical URLs and a sitemap. The build also recognizes `VERCEL_PROJECT_PRODUCTION_URL`. The original portfolio is preserved at commit `c7d1f06`. Review the immersive branch before promoting changes to production.
