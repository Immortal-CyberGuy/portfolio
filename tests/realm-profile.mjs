import { launch } from "../scripts/browser.mjs";
import { preview } from "vite";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await launch();
const dir = "test-results/profile";
const errors = [];
await mkdir(dir, { recursive: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 760 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(45000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  await page.goto(server.resolvedUrls.local[0]);
  const click = (sel) => page.locator(sel).click();
  async function room(dest) {
    await click(".open-map");
    await click('[data-destination="' + dest + '"]');
    await page.locator('[data-room="' + dest + '"]').waitFor();
  }
  await click("button.enter");
  await room("conquests");
  await click(".next-item");
  await page
    .locator("button.inspect")
    .filter({ hasText: "Summer 2025" })
    .click();
  for (const name of ["CodeClash", "AlgoVerse", "Hack-A-Tone"]) {
    await page.locator(".series button").filter({ hasText: name }).click();
    const story = await page.locator(".story").innerText();
    assert.match(story, /Gurugram|eight hours|72-hour/i);
  }
  await click(".event-shot");
  await page
    .locator("dialog.event-viewer[open] img")
    .evaluate((img) => img.decode());
  await page.keyboard.press("Escape");
  await page.locator("dialog.event-viewer[open]").waitFor({ state: "hidden" });
  await page.locator(".inscription").waitFor();
  await page.screenshot({ path: dir + "/summer-realm.jpg", quality: 92 });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: dir + "/summer-phone.jpg", quality: 92 });
  await page.keyboard.press("Escape");
  await room("nexus");
  await click('[data-node="4"]');
  await page.locator('a[href="/experience/gydexp#deposits"]').waitFor();
  assert.match(await page.locator(".story").textContent(), /PostgreSQL/);
  await page.keyboard.press("Escape");
  await room("oracle");
  await click("button.inspect");
  for (const [q, phrase] of [
    ["GitHub", "PatchWitness"],
    ["Internship", "August 2025"],
    ["Summer 2025", "AlgoVerse"],
  ]) {
    await page.locator(".ask-shortcuts button").filter({ hasText: q }).click();
    assert.match(
      await page.locator("[role=status]").textContent(),
      new RegExp(phrase),
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "The three hackathon tabs, photo dialog, property demo link and Oracle shortcuts passed.",
  );
} finally {
  await browser.close();
  server.httpServer.close();
}
