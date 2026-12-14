import { launch } from "../scripts/browser.mjs";
import { preview } from "vite";
import { writeFile, mkdir } from "node:fs/promises";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await launch();
const results = [];
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    for (const path of ["recruiter", ""]) {
      for (let i = 1; i <= 3; i++) {
        const page = await browser.newPage({ viewport: { width, height } });
        await page.addInitScript(() => {
          const data = (window.stats = {
            lcp: 0,
            layoutShiftSum: 0,
            events: [],
          });
          new PerformanceObserver((l) => {
            for (const e of l.getEntries()) data.lcp = Math.round(e.startTime);
          }).observe({ type: "largest-contentful-paint", buffered: true });
          new PerformanceObserver((l) => {
            for (const e of l.getEntries())
              if (!e.hadRecentInput) data.layoutShiftSum += e.value;
          }).observe({ type: "layout-shift", buffered: true });
          new PerformanceObserver((l) => {
            for (const e of l.getEntries())
              if (e.interactionId) data.events.push(e.duration);
          }).observe({ type: "event", buffered: true, durationThreshold: 16 });
        });
        await page.goto(server.resolvedUrls.local[0] + path);
        await page.evaluate(() => document.fonts.ready);
        if (!path) await page.waitForSelector("canvas[data-ready]");
        await page.waitForFunction(() => window.stats.lcp > 0);
        await page.waitForTimeout(800);
        const metrics = await page.evaluate(() => ({
          ...window.stats,
          bytes: performance
            .getEntriesByType("resource")
            .reduce(
              (n, r) => r.encodedBodySize + n,
              performance.getEntriesByType("navigation")[0].encodedBodySize,
            ),
        }));
        if (path) await page.locator("#skills button").first().click();
        else await page.getByLabel("Next project").click();
        if (!path) await page.waitForSelector("canvas[data-ready]");
        await page.waitForTimeout(700);
        metrics.events = await page.evaluate(() => window.stats.events);
        results.push({ width, path: path || "home", i, ...metrics });
        console.log(results.at(-1));
        await page.close();
      }
    }
  }
} finally {
  await mkdir("test-results", { recursive: true });
  await writeFile(
    "test-results/measurements.json",
    JSON.stringify({ browser: browser.version(), results }, null, 2),
  );
  await browser.close();
  server.httpServer.close();
}
