import { launch } from "../scripts/browser.mjs";
import { preview } from "vite";
import assert from "node:assert/strict";
import { AxeBuilder } from "@axe-core/playwright";
const server = await preview({ preview: { host: "127.0.0.1" } }),
  b = await launch();
const errors = [];
try {
  const ctx = await b.newContext({
    viewport: { width: 1216, height: 774 },
    reducedMotion: "reduce",
    acceptDownloads: true,
  });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  p.setDefaultTimeout(45000);
  const root = server.resolvedUrls.local[0];
  await p.goto(root);
  const click = async (t) =>
    p.getByRole("button", { name: t, exact: true }).first().click();
  const shot = async (name) => {
    await p.waitForTimeout(340);
    await p.screenshot({ path: "test-results/" + name + ".jpg", quality: 90 });
    console.log(name, await p.locator("canvas").getAttribute("data-stats"));
  };
  const scene = async (name, mode) => {
    await click("Open index");
    await p.locator(".index-menu button").filter({ hasText: name }).click();
    await p.locator("canvas[data-mode=" + mode + "]").waitFor();
    assert.equal(await p.locator("canvas").count(), 1);
  };
  await p.locator("canvas[data-mode=core]").waitFor();
  await p.mouse.click(610, 380);
  await p.locator(".part-label").first().waitFor();
  await p.locator('.part-label[data-section="property"]').click();
  await p.getByLabel("Request for").selectOption("1");
  await p.locator('[data-pin="4"]').click();
  assert.match(await p.locator(".readout").innerText(), /Property mismatch/i);
  await shot("isolation");
  await p.getByLabel("Signed in at").selectOption("1");
  await click("Staff");
  await click("Send reminder");
  await p.locator('[data-pin="7"]').click();
  assert.match(await p.locator(".readout").innerText(), /already paid/i);
  await scene("Project Engine", "projects");
  await shot("design");
  await click("Use #F5A654");
  await click("CSS");
  assert.match(await p.locator("pre").innerText(), /#F5A654/);
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    p.locator("a[download]").click(),
  ]);
  assert.equal(download.suggestedFilename(), "signal.css");
  await shot("specs");
  await click("LegalSetu");
  await click("14 days");
  await click("Translate");
  await shot("lease");
  await click("HunarSetu");
  await click("Right corner");
  await shot("paper");
  await click("Mark complete");
  await click("Resume unfinished");
  assert.match(await p.locator("h3").innerText(), /centre/i);
  await scene("Knowledge Graph", "graph");
  await shot("graph");
  await p.getByLabel("Focus on a topic").selectOption("Property platform");
  await click("Rotate right");
  await shot("network");
  await scene("Achievement Vault", "vault");
  await shot("locked");
  await click("Open vault");
  await shot("adobe");
  await click("Ideathon");
  await click("Open vault");
  await shot("ideathon");
  await scene("Intelligence Interface", "query");
  await shot("search");
  await click("Open related scene");
  assert.match(await p.locator(".readout").innerText(), /redis/i);
  await scene("Intelligence Interface", "query");
  await click("DevSnap");
  await click("Open related scene");
  assert.match(await p.locator(".inspector h2").innerText(), /DevSnap/);
  await scene("Final Transmission", "end");
  await shot("sg");
  await p.setViewportSize({ width: 390, height: 844 });
  await scene("Project Engine", "projects");
  await click("Colors");
  await shot("design-mobile");
  await scene("Knowledge Graph", "graph");
  await shot("graph-mobile");
  await scene("Achievement Vault", "vault");
  await click("DSA");
  await click("Open vault");
  await shot("dsa-mobile");
  await scene("AI Email Agent", "mail");
  await shot("mail-mobile");
  const { violations } = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  console.log(
    "mobile audit",
    JSON.stringify(
      violations.map((x) => [
        x.id,
        x.nodes[0].target,
        x.nodes[0].failureSummary,
      ]),
    ).slice(0, 500),
  );
  const fallback = await b.newPage();
  await fallback.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...args) {
      return t.startsWith("webgl") ? null : get.apply(this, [t, ...args]);
    };
  });
  await fallback.goto(root);
  await fallback.getByText("3D unavailable").waitFor();
  await fallback.locator(".boot a").click();
  await fallback.waitForURL("**/recruiter");
  console.log("Fallback passed");
  assert.deepEqual(errors, []);
  assert.equal(violations.length, 0);
} finally {
  await b.close();
  server.httpServer.close();
}
