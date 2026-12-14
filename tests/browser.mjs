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
  page.setDefaultTimeout(45000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url() + " " + r.status());
  });
  async function go(path) {
    await page.goto(root + path);
    assert.equal(new URL(page.url()).pathname, "/" + path);
    await page.evaluate(() => document.fonts.ready);
  }
  async function opening() {
    const stage = page.locator(".realm.start");
    await stage.locator("canvas[data-ready]").waitFor();
    await stage.locator("button.enter").waitFor();
    await stage.locator(".prologue").evaluate(async (el) => {
      await Promise.all(
        el.getAnimations().map((animation) => animation.finished),
      );
    });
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
      if (!route) await opening();
      else {
        await page.locator('a.mode[href="/"]').waitFor();
        assert.equal(await page.locator("canvas").count(), 0);
      }
      const measurement = await page.evaluate(() => ({
        width: innerWidth,
        overflow: document.documentElement.scrollWidth - innerWidth,
        resources: performance
          .getEntriesByType("resource")
          .filter((r) =>
            /\/(world|scene|three|chambers)-[^/]+\.js$/.test(
              new URL(r.name).pathname,
            ),
          ).length,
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
  await page.emulateMedia({ reducedMotion: "reduce" });
  await go("");
  await opening();
  await page.locator(".realm.start button.enter").click();
  const inside = page.locator(".realm.inside");
  await inside.waitFor();
  await page.locator('[data-room="forge"]').waitFor();
  await inside.locator("button.next-item").click();
  await inside.locator("button.inspect").click();
  const caseLink = inside.locator('.inscription a[href="/work/legalsetu"]');
  await caseLink.waitFor();
  await page.screenshot({ path: dir + "/forge-legalsetu.png" });
  await audit("forge");
  await caseLink.click();
  await page.waitForURL("**/work/legalsetu");
  await page.locator("#demo").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Term", exact: true }).click();
  await page.getByText("हिन्दी").click();
  assert.match(await page.locator(".entry").innerText(), /अवधि/);
  await audit("legalsetu");
  await page.locator(".mode").click();
  await page.waitForURL("**/recruiter#legalsetu");
  const skill = page
    .locator("#skills")
    .getByRole("button", { name: "React", exact: true });
  await skill.click();
  assert.equal(await skill.getAttribute("aria-pressed"), "true");
  await page.locator('.skill-links a[href="/work/devsnap"]').waitFor();
  await page.locator('.skill-links a[href="/work/legalsetu"]').waitFor();
  assert.equal(
    await page.locator('.skill-links a[href="/experience/gydexp"]').count(),
    0,
  );
  await page.getByLabel("Search portfolio facts").fill("internship");
  await page.locator('[role=status] a[href="/experience/gydexp"]').click();
  await page.waitForURL("**/experience/gydexp");
  await page.getByText("Missing date").click();
  assert.match(await page.locator(".paper").innerText(), /Human review/);
  await audit("gydexp");
  await go("work/devsnap");
  await page.getByText("Enable 3D").click();
  await page.waitForSelector("canvas[data-ready]");
  await page.screenshot({ path: dir + "/case.png", fullPage: true });
  await page.locator(".poster button").nth(1).click();
  assert.match(await page.locator("pre").innerText(), /--ink/);
  await page.getByRole("button", { name: "Select Mark" }).click();
  assert.match(await page.locator("pre").innerText(), /--signal/);
  await audit("devsnap");
  // The case model has its own context recovery path.
  await page.locator(".model canvas").scrollIntoViewIfNeeded();
  await page
    .locator(".model canvas")
    .evaluate((el) =>
      el.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
    );
  await page.getByText("Retry 3D").click();
  const recovered = page.locator(".model canvas[data-ready]");
  await recovered.waitFor();
  await recovered.scrollIntoViewIfNeeded();
  const rect = await recovered.boundingBox();
  await page.mouse.click(
    rect.x + rect.width * 0.5,
    rect.y + rect.height * 0.26,
  );
  await page.waitForURL("**/work/devsnap#step-1");
  await go("resume");
  await audit("resume");
  await page.setViewportSize({ width: 360, height: 800 });
  await go("recruiter");
  await page.getByLabel("Open menu").click();
  await page.keyboard.press("Escape");
  await page.getByLabel("Open menu").waitFor();
  await page.locator('a.mode[href="/"]').click();
  await opening();
  await page.locator('.realm.start .recruit[href="/recruiter"]').click();
  await page.waitForURL("**/recruiter");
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
    if (!path) await noscript.locator('.recruit[href="/recruiter"]').waitFor();
    assert.equal(
      await noscript.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
  }
  await noscript.close();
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
