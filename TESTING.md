# Local verification · 14 December 2026

## Production build

The project was installed inside its own directory on Windows. The default npm launcher reported Node 20 engine warnings. A project-local Node 24.24.0 runtime was selected for the tooling. A separate installation check resolved the 148 packages from the lockfile with `npm ci --offline --ignore-scripts`. This last check covers dependency resolution only.

- TypeScript, Vite and static page generation succeeded. Vite reported a size warning on the separate Three.js chunk. The minified scene is 519.85 kB, about 134.15 kB gzipped. The entry script is 259.77 kB, about 81.19 kB gzipped.
- ESLint and all three Node tests passed. The tests cover data consistency, local question lookup and private-data exclusions.
- `node tests/static.mjs` checked the six generated pages for unique titles, headings, internal assets, links and fragments. All 137 internal references resolved. This does not establish availability of external sites.
- Poppler inspection confirmed one page and links to the intended GitHub and LinkedIn profiles, DevSnap submission and original LegalSetu source. The public PDF omits direct phone, private email and unrelated profile annotations.

## Browser verification

Playwright used installed Chrome in headless mode with software WebGL. The home and recruiter pages were captured at 1920 × 1080, 1440 × 900, 1280 × 720, 768 × 1024, 390 × 844 and 360 × 800. Rerun `npm run test:e2e` and `node tests/recovery.mjs` after the production build. Results and images are local in `test-results`.

| Check | Observation |
| --- | --- |
| Layout and network | No document width overflow in the six sizes. The scene script loaded only in immersive mode. |
| Case interactions | The model opens a workflow step. Project navigation, shared ink, separate accent color, the Hindi term label, missing dates and internship search were exercised. |
| Recovery | Simulated context loss and retry, reduced-motion startup and HTML without JavaScript were tested. An additional run blocked WebGL at the browser API, navigated by touch and checked narrow case pages. |
| Keyboard and focus | Checked skip navigation and Escape on the mobile menu. Manual screen reader review is outstanding. |
| Accessibility | axe-core checks with WCAG 2 A, AA and 2.1 A, AA tags across six pages. These cover the sampled states and cannot establish complete compliance. |

## Revisions

1. The initial render clipped the bottom shadow. Moved the floor shadow outside the canvas, refined hero tracking and corrected a one-pixel mobile overflow. Rebalanced the tablet layout.
2. Corrected clean URL handling after detecting a hydration mismatch. Removed two accessibility labels that overrode visible text. Added keyboard focus on menu open and a clearer demonstration jump.
3. A first performance pass showed inconsistent switch times. Grouped 57 connectors into three instanced draws, reduced the blurred shadow texture, deferred WebGL construction until after still decoding and explicitly released discarded renderers.
4. Replacing a WebGL context on each project selection still gave slow interaction samples. The final version retains one renderer, changes the project mark and top print, and caches each print while the scene remains mounted. The camera keeps the visitor's orientation. Static mode still releases the renderer.

## Local performance sample

Three cold browser contexts per viewport and route, local HTTP preview, headless Chrome 158.0.8127.109, software rendering, no simulated network or CPU throttling. The table reports observed largest contentful paint in milliseconds, cumulative layout shift entries summed over startup and the largest reported event duration per sample. An em dash indicates no qualifying event timing entry was returned.

| Route and viewport | LCP samples (ms) | Median LCP (ms) | Max shift sum | Event samples (ms) |
| --- | --- | ---: | ---: | --- |
| Recruiter 1440 × 900 | 1384, 436, 448 | 448 | 0.0036 | 112, 88, 112 |
| Recruiter 390 × 844 | 360, 416, 284 | 360 | 0.0420 | 64, 64, 64 |
| Home 1440 × 900 | 1240, 988, 856 | 988 | 0.0017 | 688, —, — |
| Home 390 × 844 | 416, 488, 464 | 464 | 0.0022 | 480, 472, 472 |

The test selects a technology on the recruiter page or advances the home exhibit. The immersive interaction samples exceeded 200 ms with software WebGL. Keeping the context reduced recreation work but did not reliably improve recorded latency. Profile texture uploads and rendering on a physical mid-range phone before making a performance claim. These event samples are not field INP. No field data was collected. Machine-readable runs are in `test-results/measurements.json`.

## Internal review

These are design judgments on a 0–5 scale. Unverified device performance and real user comprehension stay open. No aggregate score is claimed.

| Dimension | Weight | Rating | Reason to revisit |
| --- | ---: | ---: | --- |
| Originality | 20% | 4 | The model and interaction have a common design language. Each project shares the same housing. |
| Craft | 20% | 4 | Strong type, spacing, original detailing and consistent stills. Check font rendering on iOS. |
| 3D interaction | 15% | 4 | Rotation and layer selection have corresponding content. Test discoverability with unfamiliar visitors. |
| Engineering | 15% | 4 | Typed facts, HTML generation and resource cleanup. The renderer remains a substantial optional download. |
| Accuracy | 10% | 4 | Collaboration and source dates are explicit. Hack-A-Tone placement relies on the supplied résumé. |
| Performance | 10% | Pending | Measure sustained GPU performance and real-user interactions. |
| Recruiter experience | 5% | 4 | Direct résumé and project links work. No recruiter interview was performed. |
| Accessibility and reliability | 5% | 4 | Automated and targeted keyboard tests passed. Test screen reader behavior and further browsers. |

## Scope

No paid service, live AI provider, tracking, public host or employer API is used. The examples are illustrative. No real customer or legal data is processed. Firefox, Safari, physical devices, real-world network conditions, 60 FPS and field Core Web Vitals have not been verified.
