import { launch } from "../scripts/browser.mjs";
import assert from "node:assert/strict";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await launch();
const root = server.resolvedUrls.local[0];
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.startsWith("webgl")) return null;
      return get.call(this, type, ...args);
    };
  });
  await page.goto(root);
  await page.getByText("Retry 3D").waitFor();
  await page.getByLabel("Next project").tap();
  await page.locator(".current").tap();
  await page.waitForURL("**/work/legalsetu");
  await page.getByText("हिन्दी").tap();
  await page.getByRole("button", { name: "Term", exact: true }).tap();
  assert.match(await page.locator(".entry").innerText(), /अवधि/);
  for (const path of [
    "work/devsnap",
    "work/legalsetu",
    "experience/gydexp",
    "resume",
  ]) {
    await page.goto(root + path);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
      path,
    );
  }
  const desk = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  await desk.goto(root);
  await desk.waitForSelector("canvas[data-ready]");
  await desk.keyboard.press("Tab");
  await desk.keyboard.press("Enter");
  assert.equal(new URL(desk.url()).hash, "#main");
  const rect = await desk.locator("canvas").boundingBox();
  const x = rect.x + rect.width * 0.5,
    y = rect.y + rect.height * 0.35;
  await desk.mouse.move(x, y);
  await desk.mouse.down();
  await desk.mouse.move(x + 130, y, { steps: 8 });
  await desk.mouse.up();
  await desk.waitForTimeout(800);
  await desk.screenshot({ path: "test-results/rotated.png" });
  assert.equal(new URL(desk.url()).pathname, "/");
  await desk.getByText("Static view").click();
  await desk.getByText("Enable 3D").waitFor();
  console.log(
    "Touch, WebGL blocked, narrow case pages, skip navigation, drag and static view passed.",
  );
} finally {
  await browser.close();
  server.httpServer.close();
}
