import { launch } from "./browser.mjs";
import { preview } from "vite";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await launch();
const dir = "test-results/realm";
const errors = [];
await mkdir(dir, { recursive: true });
try {
  const mobile = process.argv.includes("--mobile");
  const p = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1280, height: 720 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: "reduce",
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      console.log("ERROR", m.text().slice(0, 1100));
      errors.push(m.text().slice(0, 150));
    }
  });
  p.on("pageerror", (e) => {
    console.log("PAGE ERROR", e);
    errors.push(e.message);
  });
  p.setDefaultTimeout(30000);
  await p.goto(server.resolvedUrls.local[0], { waitUntil: "networkidle" });
  await p.waitForSelector("canvas[data-ready]");
  await p.evaluate(() => document.fonts.ready);
  async function shot(name) {
    await p.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => r(true))),
        ),
    );
    await p.screenshot({
      path: dir + "/" + (mobile ? "m-" : "") + name + ".jpg",
      quality: 93,
    });
    console.log(name);
  }
  const tap = async (sel) =>
    mobile ? p.locator(sel).tap() : p.locator(sel).click();
  await shot("still");
  if (!mobile) await p.mouse.click(640, 250);
  else await tap("button.enter");
  for (const [i, id] of [
    "forge",
    "conquests",
    "nexus",
    "codex",
    "oracle",
    "horizon",
  ].entries()) {
    await p.locator('[data-room="' + id + '"]').waitFor();
    await shot(id);
    if (i === 0) {
      await tap("button.next-item");
      await shot("folio");
      await tap("button.previous-item");
    }
    if (i === 5) break;
    if (i === 2 || i === 3) await tap('[data-node="1"]');
    else if (i === 0 && !mobile) await p.mouse.click(640, 360);
    else await tap(".inspect");
    await p.locator(".inscription").waitFor();
    if (i === 4) {
      await p.locator("#query").fill("What did he build at GydeXP?");
      await p.keyboard.press("Enter");
      await p.locator('[role=status] a[href="/experience/gydexp"]').waitFor();
    }
    await shot(id + "-read");
    await tap(".inscription .dismiss");
    if (i === 0 && !mobile) await p.mouse.click(1134, 360);
    else await tap(".east");
  }
  await tap(".open-map");
  await shot("map");
  await tap("[data-destination=forge]");
  await p.locator("[data-room=forge]").waitFor();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
