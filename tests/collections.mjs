import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { preview } from "vite";
import { AxeBuilder } from "@axe-core/playwright";
import { launch } from "../scripts/browser.mjs";
const remote = process.argv[2] === "live";
const server = remote
  ? null
  : await preview({ preview: { host: "127.0.0.1" } });
const root =
  server?.resolvedUrls.local[0] ??
  "https://shubham-garg-portfolio-sandy.vercel.app/";
const dir = "test-results/" + (remote ? "collections-live" : "collections");
await mkdir(dir, { recursive: true });
const b = await launch();
try {
  const ctx = await b.newContext({
    viewport: { width: 1360, height: 820 },
    reducedMotion: "reduce",
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e);
    errors.push(e.message);
  });
  p.on("console", (e) => {
    if (e.type() === "error") console.log(e.text().slice(0, 200));
  });
  p.setDefaultTimeout(65000);
  const at = async (id) => {
    await p.locator("canvas[data-mode=" + id + "]").waitFor();
    await p.evaluate(() => document.fonts.ready);
  };
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const focus = (name) => p.locator("#map-filter").selectOption(name);
  async function shot(name) {
    await p.waitForFunction(() =>
      Array.from(document.querySelectorAll(".chip-face")).every(
        (el) => el.style.visibility === "visible" && el.style.width,
      ),
    );
    await p.waitForTimeout(280);
    const stats = await p.evaluate(() => {
      const panel = document.querySelector(".inspector"),
        r = panel.getBoundingClientRect();
      const labels = [...document.querySelectorAll(".chip-face")].map((el) =>
        el.getBoundingClientRect(),
      );
      return {
        extra: panel.scrollHeight - panel.clientHeight,
        blocked: labels.filter(
          (b, i) =>
            b.x < 0 ||
            b.right > innerWidth ||
            b.y < 0 ||
            (b.right > r.left && b.bottom > r.top) ||
            labels.some(
              (s, k) =>
                k < i &&
                s.left < b.right &&
                s.right > b.left &&
                s.y < b.bottom &&
                s.bottom > b.y,
            ),
        ).length,
        stats: document.querySelector("canvas").dataset.stats,
      };
    });
    console.log(name, stats);
    await p.screenshot({ path: dir + "/" + name + ".jpg", quality: 93 });
    if (!name.includes("zoom")) assert.equal(stats.blocked, 0);
  }
  async function audit() {
    const { violations } = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    for (const v of violations) {
      const issue = [v.id, v.nodes[0].target, v.nodes[0].failureSummary];
      console.log(issue);
      errors.push(issue);
    }
  }
  await p.goto(root + "#explore/vault");
  await at("vault");
  await shot("adobe");
  // Select the second index on the projected outer ring.
  await p.mouse.click(670, 280);
  await p
    .locator(".medal-info h2")
    .filter({ hasText: "Hack-A-Tone" })
    .waitFor({ timeout: 12000 });
  await shot("delhi");
  await click("Close vault");
  await shot("closed");
  await click("Next achievement");
  await shot("ideathon");
  await audit();
  await click("Previous achievement");
  await click("Previous achievement");
  await click("DevSnap stack");
  await at("graph");
  await shot("project");
  await click("Focus on TypeScript");
  await shot("skill");
  await click("By project");
  assert.equal(await p.locator("#map-filter").inputValue(), "DevSnap");
  await focus("Property platform");
  await shot("property");
  await click("Next connections");
  await shot("property2");
  await click("By skill");
  await focus("Redis");
  await shot("redis");
  assert.match(await p.locator(".project-links").innerText(), /Email agent/);
  await audit();
  await click("Focus on LegalSetu");
  await shot("legal");
  await click("Rotate right");
  await click("Zoom in");
  await shot("zoom");
  await click("Reset graph");
  assert.equal(await p.locator("#map-filter").inputValue(), "LegalSetu");
  await focus("Raahi");
  await shot("one");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(root + "#explore/graph");
  await p.reload();
  await at("graph");
  await shot("phone");
  await focus("Property platform");
  await shot("phone-many");
  await click("By skill");
  await focus("Redis");
  await shot("phone-redis");
  await audit();
  await p.goto(root + "#explore/vault");
  await at("vault");
  await shot("phone-vault");
  await click("DSA");
  await shot("phone-dsa");
  await audit();
  await p.setViewportSize({ width: 360, height: 740 });
  await click("AlgoVerse");
  await shot("small");
  await p.setViewportSize({ width: 1024, height: 768 });
  await click("CodeClash");
  await shot("tablet");
  await click("LegalSetu stack");
  await at("graph");
  await shot("tablet-graph");
  assert.deepEqual(errors, []);
  console.log("All collection checks passed");
} finally {
  await b.close();
  server?.httpServer.close();
}
