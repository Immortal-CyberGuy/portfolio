import { launch } from "../scripts/browser.mjs";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1" } }),
  b = await launch();
try {
  const p = await b.newPage({ viewport: { width: 1120, height: 740 } });
  p.on("pageerror", (e) => console.log(e.message));
  p.setDefaultTimeout(75000);
  await p.goto(server.resolvedUrls.local[0]);
  await p.locator("canvas[data-mode=core]").waitFor();
  const stats = await p.evaluate(async () => {
    const gl = document.querySelector("canvas").getContext("webgl2"),
      ext = gl.getExtension("WEBGL_debug_renderer_info");
    const hardware = ext
      ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
      : "unknown";
    const before = performance.now();
    for (let i = 0; i < 12; i++) await new Promise(requestAnimationFrame);
    return {
      hardware,
      meanMs: Math.round((performance.now() - before) / 12),
      stats: document.querySelector("canvas").dataset.stats,
    };
  });
  console.log(stats);
  await p.screenshot({ path: "test-results/motion.jpg", quality: 90 });
  await p.mouse.wheel(0, 300);
  await p.locator(".part-label").first().waitFor();
  await p.waitForTimeout(1700);
  await p.locator(".part-label[data-section='mail']").click({ force: true });
  await p.locator("canvas[data-mode=moving]").waitFor();
  await p.locator("canvas[data-mode=mail]").waitFor();
  await p.locator(".run").click();
  await p.waitForTimeout(2200);
  await p.locator(".run").click();
  const stopped = await p.locator(".readout").innerText();
  await p.waitForTimeout(2200);
  assert.equal(await p.locator(".readout").innerText(), stopped);
  console.log("Paused", stopped.slice(0, 50));
  await p.locator('[data-pin="8"]').click();
  await p.getByText("Replay", { exact: true }).click();
  await p.locator(".readout").getByText("Inbox", { exact: true }).waitFor();
  console.log("Wheel, transition, pause and replay passed");
} finally {
  await b.close();
  server.httpServer.close();
}
