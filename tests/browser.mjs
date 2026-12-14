import { launch } from "../scripts/browser.mjs";
import { preview } from "vite";
import { AxeBuilder } from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await launch();
const root = server.resolvedUrls.local[0];
const dir = "test-results";
const errors = [],
  a11y = {},
  results = [];
await mkdir(dir, { recursive: true });
try {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(25000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url() + " " + r.status());
  });
  async function go(path) {
    await page.goto(root + path);
    if (path)
      assert.notEqual(await page.title(), "Shubham Garg — Software Engineer");
    await page.evaluate(() => document.fonts.ready);
  }
  async function audit(name) {
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    a11y[name] = violations.map((v) => [
      v.id,
      v.nodes.map((n) => n.target),
      v.nodes[0]?.failureSummary,
    ]);
  }
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [360, 800],
    [1920, 1080],
    [1280, 720],
    [768, 1024],
  ]) {
    await page.setViewportSize({ width, height });
    for (const route of ["", "recruiter"]) {
      await go(route);
      if (!route) await page.waitForSelector("canvas[data-ready]");
      const measurement = await page.evaluate(() => ({
        width: innerWidth,
        overflow: document.documentElement.scrollWidth - innerWidth,
        resources: performance
          .getEntriesByType("resource")
          .filter((r) => r.name.includes("scene-") && r.name.endsWith(".js"))
          .length,
      }));
      results.push({ route, ...measurement });
      assert.equal(measurement.overflow, 0);
      if (route) assert.equal(measurement.resources, 0);
      await page.screenshot({
        path: dir + "/" + (route || "home") + width + ".png",
        fullPage: !!route,
      });
      if (width === 1440) await audit(route || "home");
      console.log(width, route || "home");
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await go("");
  const firstCanvas = await page.waitForSelector("canvas[data-ready]");
  await page.getByLabel("Previous project").click();
  assert.equal(await page.locator(".current strong").innerText(), "GydeXP");
  await page.getByLabel("Next project").click();
  assert.equal(await page.locator(".current strong").innerText(), "DevSnap");
  await page.getByRole("button", { name: "Nov 2026 AdvoTalk" }).click();
  assert.match(await page.locator(".milestone").innerText(), /consultation/);
  await page.getByLabel("Next project").click();
  await page.waitForSelector("canvas[data-ready]");
  assert.ok(await firstCanvas.evaluate((el) => el.isConnected));
  await page.screenshot({ path: dir + "/legalsetu.png" });
  await page.locator(".current").click();
  await page.locator("#demo").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Term", exact: true }).click();
  await page.getByText("हिन्दी").click();
  assert.match(await page.locator(".entry").innerText(), /अवधि/);
  await audit("legalsetu");
  await page.locator(".mode").click();
  assert.equal(new URL(page.url()).hash, "#legalsetu");
  await page.getByLabel("Search portfolio facts").fill("internship");
  await page.locator("[role=status] a").click();
  await page.getByText("Missing date").click();
  assert.match(await page.locator(".paper").innerText(), /Human review/);
  await audit("gydexp");
  await go("work/devsnap");
  await page.waitForSelector("canvas[data-ready]");
  await page.screenshot({ path: dir + "/case.png", fullPage: true });
  await page.locator(".poster button").nth(1).click();
  assert.match(await page.locator("pre").innerText(), /--ink/);
  await page.getByRole("button", { name: "Select Mark" }).click();
  assert.match(await page.locator("pre").innerText(), /--signal/);
  await audit("devsnap");
  await go("resume");
  await audit("resume");
  await go("");
  await page.waitForSelector("canvas[data-ready]");
  await page
    .locator("canvas")
    .evaluate((el) =>
      el.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
    );
  await page.getByText("Retry 3D").click();
  await page.waitForSelector("canvas[data-ready]");
  const rect = await page.locator("canvas").boundingBox();
  await page.mouse.click(
    rect.x + rect.width * 0.5,
    rect.y + rect.height * 0.26,
  );
  await page.waitForURL("**/work/devsnap#step-1");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await go("");
  await page.getByText("Enable 3D").waitFor();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByLabel("Open menu").click();
  await page.keyboard.press("Escape");
  await page.getByLabel("Open menu").waitFor();
  const noscript = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  for (const path of [
    "",
    "resume",
    "recruiter",
    "work/devsnap",
    "experience/gydexp",
    "work/legalsetu",
  ]) {
    await noscript.goto(root + path);
    await noscript.locator("h1").waitFor();
    assert.equal(
      await noscript.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
  }
  await ctx.close();
  console.log(
    "Checked both modes in six viewports, case interactions and fallbacks",
  );
} finally {
  const report = { errors, a11y, results };
  console.log(JSON.stringify(report));
  await writeFile(dir + "/report.json", JSON.stringify(report, null, 2));
  await browser.close();
  server.httpServer.close();
}
assert.deepEqual(errors, []);
for (const checks of Object.values(a11y)) assert.deepEqual(checks, []);
