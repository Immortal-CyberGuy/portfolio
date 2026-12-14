import { launch } from "../scripts/browser.mjs";
import { preview } from "vite";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await launch();
try {
  const dir = "test-results/collections";
  await mkdir(dir, { recursive: true });
  const ctx = await browser.newContext({
    viewport: { width: 1180, height: 760 },
    reducedMotion: "no-preference",
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const time = new Date("2026-01-12T00:00:00Z");
  await p.clock.install({ time });
  await p.clock.pauseAt(new Date(+time + 1000));
  await p.goto(server.resolvedUrls.local[0] + "#explore/vault");
  p.setDefaultTimeout(65000);
  await p.locator(".medal-index").waitFor({ state: "attached" });
  const tick = async (n, ms = 138) => {
    for (let i = 0; i < n; i++) await p.clock.fastForward(ms);
  };
  const act = async (sel) => {
    await p
      .locator(sel)
      .first()
      .evaluate((e) => e.click());
    await p.waitForTimeout(90);
  };
  const snap = async (s) => {
    await p.screenshot({ path: dir + "/" + s + ".jpg", quality: 95 });
    console.log(s, await p.locator("canvas").getAttribute("data-stats"));
  };
  await tick(12);
  await snap("iris");
  await tick(9);
  await snap("reveal");
  await act(".medal-index button:nth-child(2)");
  await tick(2);
  await act(".medal-index button:nth-child(6)");
  await tick(1);
  await act(".medal-index button:nth-child(3)");
  await tick(14);
  await snap("index-three");
  assert.match(await p.locator(".medal-info").innerText(), /Ideathon/);
  await act(".medal-index button:nth-child(1)");
  await tick(13);
  await act(".evidence button");
  await tick(13);
  await snap("board");
  assert.equal(await p.locator("canvas").getAttribute("data-mode"), "graph");
  await act('.chip-face[aria-label="Focus on TypeScript"]');
  await tick(8);
  await snap("pivot");
  assert.equal(await p.locator("#map-filter").inputValue(), "TypeScript");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
