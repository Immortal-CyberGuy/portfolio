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
      for (let i = 1; i <= 2; i++) {
        const page = await browser.newPage({ viewport: { width, height } });
        await page.addInitScript(() => {
          const data = (window.stats = {
            lcp: 0,
            layoutShiftSum: 0,
            events: [],
          });
          const clear = WebGL2RenderingContext.prototype.clear;
          window.draws = [];
          WebGL2RenderingContext.prototype.clear = function (...args) {
            window.draws.push(performance.now());
            return clear.apply(this, args);
          };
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
        if (!path)
          await page.waitForSelector("canvas.realm-canvas[data-ready]");
        // Browser animation-frame cadence during the prologue. This isn't
        // GPU timing and cannot stand in for measurements on real devices.
        const sample = await page.evaluate(async () => {
          const gl = document
            .querySelector(".realm-canvas")
            ?.getContext("webgl2");
          if (!gl) return null;
          const ext = gl.getExtension("WEBGL_debug_renderer_info");
          const renderer = gl.getParameter(
            ext?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER,
          );
          const timestamps = [];
          const start = window.draws.length;
          await new Promise((done) => {
            function tick(t) {
              timestamps.push(t);
              if (t - timestamps[0] >= 3600) done();
              else requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
          });
          const duration = timestamps.at(-1) - timestamps[0];
          const intervals = timestamps
            .slice(1)
            .map((t, n) => t - timestamps[n]);
          intervals.sort((a, b) => a - b);
          return {
            renderer,
            draws: window.draws.length - start,
            buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
            devicePixelRatio,
            frames: intervals.length,
            durationMs: Math.round(duration),
            rafFps: Number(((1000 * intervals.length) / duration).toFixed(1)),
            p95FrameMs: Math.round(
              intervals[Math.ceil(intervals.length * 0.95) - 1],
            ),
          };
        });
        if (path) await page.waitForTimeout(600);
        await page
          .waitForFunction(() => window.stats.lcp > 0, null, { timeout: 2500 })
          .catch(() => {});
        const metrics = await page.evaluate(() => ({
          ...window.stats,
          lcp: window.stats.lcp || null,
          userAgent: navigator.userAgent,
          bytes: performance
            .getEntriesByType("resource")
            .reduce(
              (n, r) => r.encodedBodySize + n,
              performance.getEntriesByType("navigation")[0].encodedBodySize,
            ),
        }));
        if (path) await page.locator("#skills button").first().click();
        else {
          await page.locator("button.enter").click();
          await page.locator(".realm.inside").waitFor({ timeout: 60000 });
        }
        await page.waitForTimeout(700);
        metrics.events = await page.evaluate(() => window.stats.events);
        results.push({ width, path: path || "home", i, ...metrics, sample });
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
