# Verifying the Immortal System

Use Node 24 and Playwright Chromium or Chrome. Run commands from the portfolio directory.

| Command | Coverage |
| --- | --- |
| `npm run lint` and `npm test` | Source checks, professional data, email routing, playback, permission combinations and graph provenance |
| `npm run build` and `node tests/static.mjs` | TypeScript, pre-rendering, route anchors, assets and professional content checks |
| `npm run test:system` | Core, stage inspection, replay, tenant isolation, sample export, paper folding, vault, graph, local search and WebGL failure |
| `npm run test:story` | Guided walkthrough on desktop and mobile, context and access branches, history, axe checks, camera transitions and pause timing |
| `npm run test:collections` | Vault controls, evidence, project and skill navigation, larger stacks, responsive 3D labels, accessibility, transitions and rapid changes |
| `npm run test:e2e` | Desktop and phone layout, axe checks, recruiter routes, no JavaScript and case model recovery |
| `node tests/profile.mjs` | Recruiter photos and the two-property sample at desktop and mobile sizes |

Build before browser checks. The tests start their own local preview and put screenshots and reports in ignored `test-results`. Use the build’s URL printed by `npm run preview` to try the site manually.

## Rendering measurements

The canvas exposes `data-stats` as draw calls, triangles, live renderer textures, sampled frame rate and pixel ratio. The last two values are diagnostic. Reduced motion suspends idle drawing and can report zero fps. The full core rendered with 69 calls and about 220k triangles. The CPU WebGL path uses a studio matcap, a lower resolution and about 113k triangles. The latter was measured in Chrome with SwiftShader at 1120 × 740. It averaged 329 ms across 12 frame intervals in one run. This is a CPU measurement and varies with other workloads. It does not predict hardware GPU speed.

Manual review should cover real phone touch and GPU performance, keyboard navigation, screen reader announcements, focus and texture quality. Automated accessibility checks cover a subset of those behaviors.
