# Checking The Immortal Realm

Use Node 24, npm and a local copy of Chrome or Playwright Chromium. Build from the portfolio directory. The browser scripts start temporary local servers and write their output under the ignored `test-results` directory.

```sh
npm ci
npm run lint
npm test
npm run build
node tests/static.mjs
npm run test:e2e
node tests/recovery.mjs
node tests/profile.mjs
node tests/realm-profile.mjs
node scripts/inspect-opening.mjs
node scripts/inspect-realm.mjs
node scripts/inspect-realm.mjs --mobile
node tests/journey.mjs
node tests/performance.mjs
```

## Coverage

- Seven unit tests check known page references, cyclic portal travel, project links, local answer retrieval and private-data exclusions. The static test checks HTML references and route titles.
- The browser suite covers 1920 × 1080, 1440 × 900, 1280 × 720, 768 × 1024, 390 × 844 and 360 × 800. It checks overflow, the separate recruiter bundle, an artifact-to-case journey, the three professional demos, menu navigation and script-free content. Automated axe checks sample the prologue, Forge inscription, recruiter view, résumé and case studies against WCAG 2.0 and 2.1 A and AA rules. See `test-results/report.json`.
- The profile check covers the three-event LinkedIn recap, photo decoding, the email review decision, simulated deposits and access restrictions at two hotels. It saves 390 px and 1366 px captures under `test-results/profile`.
- Recovery tests simulate blocked WebGL, disabled JavaScript and lost context. They exercise the clear path into the professional overview, touch, Hindi display, narrow case pages, motion, audio and skip navigation.
- The opening inspection saves the prologue and transforming gate at three viewport sizes. The other inspection runs capture all six rooms, expanded details, an Oracle answer, the map and the return trip with reduced motion enabled. The desktop route includes direct 3D picks on the monument, a foreground sculpture and a portal.
- The animated journey exercises keyboard entry, inspection pages, drag, travel, pause, viewport changes and map access from a node. The image files in `test-results/realm` are local quality review material.

## Interpreting timing results

`tests/performance.mjs` writes two cold-page samples per mode and viewport to `test-results/measurements.json`. Inspect transferred bytes, LCP, layout shifts, buffered interaction durations, WebGL clears, drawing buffer size and animation frame cadence. A browser animation callback can happen without a rendered frame. A WebGL clear counts work submitted by the application and does not measure completed GPU work.

The Windows validation browser uses SwiftShader software WebGL. The immersive opening loads about 1.2 MB from the local production server, including both skies. The recruiter page uses about 210 KB and loads no Three.js runtime. Vite flags the dynamically imported Three.js module for its uncompressed size. Its compressed size is approximately 137 KB.

The software renderer can be slow. The app limits drawing work in flight and reduces drawing resolution after repeated slow frames. Pausing restores full still-image resolution within the pixel budget. Test production motion on a physical phone and a hardware-accelerated desktop before making frame-rate claims. The browser checks do not assess sound quality or replace manual keyboard and screen reader testing.
