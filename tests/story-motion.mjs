import { launch } from "../scripts/browser.mjs";
import { preview } from "vite";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await launch();
const errors = [];
try {
  const dir = "test-results/story";
  await mkdir(dir, { recursive: true });
  const p = await browser.newPage({ viewport: { width: 1200, height: 740 } });
  p.setDefaultTimeout(75000);
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  const clock = new Date("2026-01-12T00:00:00Z");
  await p.clock.install({ time: clock });
  await p.clock.pauseAt(new Date(+clock + 1000));
  await p.goto(server.resolvedUrls.local[0]);
  await p.locator("canvas[data-mode=core]").waitFor({ state: "attached" });
  const frame = async (n, ms = 175) => {
    for (let i = 0; i < n; i++) await p.clock.fastForward(ms);
  };
  const shot = async (name) => {
    await p.screenshot({ path: dir + "/" + name + ".jpg", quality: 94 });
    console.log(name, await p.locator("canvas").getAttribute("data-mode"));
  };
  const click = async (sel) => {
    await p
      .locator(sel)
      .first()
      .evaluate((el) => el.click());
    await p.waitForTimeout(65);
  };
  await frame(8);
  await click(".explode");
  await frame(3);
  await shot("unfold");
  await frame(5);
  await click(".explode");
  await frame(7);
  await click(".begin");
  await frame(3, 202);
  await shot("flight");
  assert.equal(await p.locator("canvas").getAttribute("data-mode"), "moving");
  await frame(6, 205);
  await frame(6, 218);
  await shot("request");
  assert.equal(await p.locator("canvas").getAttribute("data-mode"), "mail");
  await frame(4);
  await click(".trace-play");
  const before = await p.locator(".decision").innerText();
  await p.clock.fastForward(3000);
  assert.equal(await p.locator(".decision").innerText(), before);
  await click(".advance");
  await frame(3, 209);
  await shot("transfer");
  await frame(6, 208);
  await click(".advance");
  await frame(11);
  await shot("handoff");
  await click(".advance");
  await frame(12);
  await shot("shutters");
  await frame(9);
  await shot("award");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
