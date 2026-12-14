import { launch } from "../scripts/browser.mjs";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1" } }),
  b = await launch();
try {
  const p = await b.newPage({
    viewport: { width: 1344, height: 824 },
    reducedMotion: "reduce",
  });
  p.on("pageerror", (e) => console.log(e));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 400));
  });
  p.setDefaultTimeout(35000);
  await p.goto(server.resolvedUrls.local[0]);
  const shot = async (name, mode = "core") => {
    await p.locator("canvas[data-mode=" + mode + "]").waitFor();
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(350);
    console.log(name, await p.locator("canvas").getAttribute("data-stats"));
    await p.screenshot({ path: "test-results/" + name + ".jpg", quality: 92 });
  };
  await shot("core");
  await p.locator(".explode").click();
  await shot("split");
  await p.locator('.part-label[data-section="mail"]').click();
  await shot("trace", "mail");
  await p.getByText("Unclear", { exact: true }).click();
  await p.locator(".node-label").last().click();
  assert.match(await p.locator(".readout").innerText(), /escalated/i);
  await p.setViewportSize({ width: 390, height: 844 });
  await shot("mail-small", "mail");
  await p.keyboard.press("Escape");
  await shot("core-small");
  await p.locator(".explode").click();
  await shot("split-small");
} finally {
  await b.close();
  server.httpServer.close();
}
