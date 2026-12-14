import { launch } from "../scripts/browser.mjs";
import { preview } from "vite";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await launch();
try {
  const page = await browser.newPage({
    viewport: { width: 896, height: 560 },
    reducedMotion: "no-preference",
  });
  page.setDefaultTimeout(45000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await mkdir("test-results/realm", { recursive: true });
  const snapshot = async (name) =>
    page.screenshot({
      path: "test-results/realm/" + name + ".jpg",
      quality: 92,
    });
  const enter = page.locator("button.enter");
  const settled = () =>
    page.waitForFunction(
      () =>
        document
          .querySelector(".realm.inside")
          ?.style.getPropertyValue("--veil") === "0.000",
    );
  await page.goto(server.resolvedUrls.local[0]);
  await page.locator("canvas[data-ready]").waitFor();
  await enter.press("Enter");
  await page.locator(".realm.enter").waitFor();
  await page.waitForTimeout(1450);
  await snapshot("awakening");
  await page.locator("[data-room=forge]").waitFor();
  await settled();
  await page.keyboard.press("ArrowRight");
  await page.locator(".inspect").filter({ hasText: "LegalSetu" }).waitFor();
  await page.keyboard.press("Enter");
  await page.locator(".inscription").waitFor();
  await page.locator(".leaves button").nth(2).click();
  await page
    .locator(".leaves button")
    .nth(2)
    .getAttribute("aria-pressed")
    .then((v) => assert.equal(v, "true"));
  await page.mouse.move(178, 262);
  await page.mouse.down();
  await page.mouse.move(259, 274, { steps: 3 });
  await page.mouse.up();
  await page.keyboard.press("Escape");
  await page.keyboard.press("w");
  await page.locator("[data-room=conquests]").waitFor();
  await settled();
  await snapshot("moving-hall");
  await page.keyboard.press("m");
  await page.locator("[data-destination=nexus]").click();
  await page.locator("[data-room=nexus]").waitFor();
  await settled();
  await page.locator(".motion").click();
  await page.getByRole("button", { name: "Resume motion" }).waitFor();
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(1300);
  await snapshot("tablet");
  await page.locator('[data-node="1"]').click();
  await page.locator(".inscription").filter({ hasText: "Redis" }).waitFor();
  await page.locator(".open-map").click();
  await page.locator("[data-destination=horizon]").click();
  await page.locator('.farewell a[href="/resume"]').waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Animated entry, keyboard, inspection, drag, adjacent travel, map travel, pause, resize, node selection and final links passed.",
  );
} finally {
  await browser.close();
  server.httpServer.close();
}
