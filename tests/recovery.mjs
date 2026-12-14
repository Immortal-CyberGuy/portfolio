import { launch } from "../scripts/browser.mjs";
import assert from "node:assert/strict";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await launch();
const root = server.resolvedUrls.local[0];
const fallback = (page) =>
  page.getByRole("link", { name: /Explore without 3D/i });
async function openRecruiter(page, touch = false) {
  const link = fallback(page);
  await link.waitFor();
  assert.equal(await link.getAttribute("href"), "/recruiter");
  if (touch) await link.tap();
  else await link.click();
  await page.waitForURL("**/recruiter");
  await page.locator('a.work-row[href="/work/legalsetu"]').waitFor();
  assert.equal(await page.locator(".realm-canvas").count(), 0);
}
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
  await openRecruiter(page, true);
  await page.locator('a.work-row[href="/work/legalsetu"]').tap();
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
  await page.close();
  const plain = await browser.newPage({ javaScriptEnabled: false });
  await plain.goto(root);
  await openRecruiter(plain);
  await plain.close();
  const desk = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "no-preference",
  });
  await desk.goto(root);
  const canvas = desk.locator("canvas.realm-canvas[data-ready]");
  await canvas.waitFor();
  const button = (name) => desk.getByRole("button", { name });
  await button(/pause motion/i).press("Enter");
  await button(/resume motion/i).waitFor();
  const off = button(/sound off/i);
  const on = button(/sound on/i);
  assert.equal(await off.getAttribute("aria-pressed"), "false");
  await off.click();
  await on.waitFor();
  assert.equal(await on.getAttribute("aria-pressed"), "true");
  await on.click();
  await off.waitFor();
  await button(/resume motion/i).press("Enter");
  await button(/pause motion/i).waitFor();
  await canvas.evaluate((el) => {
    const ext = el.getContext("webgl2")?.getExtension("WEBGL_lose_context");
    if (ext) ext.loseContext();
    else el.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
  });
  await openRecruiter(desk);
  await desk.locator(".skip").press("Enter");
  await desk.waitForURL("**/recruiter#main");
  await desk.close();
  console.log(
    "Touch, blocked WebGL, JS disabled, narrow case pages, motion and sound controls, context loss, recruiter fallback and skip navigation passed.",
  );
} finally {
  await browser.close();
  server.httpServer.close();
}
