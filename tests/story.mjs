import { launch } from "../scripts/browser.mjs";
import { preview } from "vite";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await launch(),
  errors = [];
const dir = "test-results/story";
await mkdir(dir, { recursive: true });
try {
  const ctx = await browser.newContext({
    viewport: { width: 1366, height: 820 },
    reducedMotion: "reduce",
  });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.setDefaultTimeout(60000);
  const root = server.resolvedUrls.local[0];
  const click = (s) => p.locator(s).first().click();
  const press = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const wait = (mode) => p.locator("canvas[data-mode=" + mode + "]").waitFor();
  const shot = async (mode, name = mode) => {
    await wait(mode);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(180);
    console.log(
      name,
      await p.evaluate(() => {
        const panel = document.querySelector(".inspector");
        return [
          panel ? panel.scrollHeight - panel.clientHeight : 0,
          document.querySelectorAll("canvas").length,
        ];
      }),
    );
    await p.screenshot({ path: dir + "/" + name + ".jpg", quality: 91 });
    assert.equal(await p.locator("canvas").count(), 1);
  };
  const audit = async (mode) => {
    const { violations } = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    for (const v of violations) {
      const detail = [mode, v.id, v.nodes[0].target, v.nodes[0].failureSummary];
      errors.push(detail);
      console.log(detail);
    }
  };
  await p.goto(root);
  await shot("core");
  await click(".begin");
  await shot("mail");
  await press("Inspect Redis");
  await shot("mail", "memory");
  await press("Try without memory");
  await press("Inspect Staff review");
  assert.match(await p.locator(".decision").innerText(), /staff/i);
  await audit("mail");
  await click(".advance");
  await press("Try Lake House");
  await press("Inspect Role check");
  await shot("property");
  assert.match(await p.locator(".decision").innerText(), /property mismatch/i);
  await press("Retry at Hill House");
  await press("Inspect Hill DB");
  assert.match(await p.locator(".decision").innerText(), /204/);
  await click(".advance");
  await press("Use #F5A654");
  await shot("projects");
  await press("Open lab");
  await press("CSS");
  assert.match(await p.locator("pre").innerText(), /F5A654/);
  await press("Read story");
  await click(".advance");
  await press("Reveal award");
  await shot("vault");
  await click(".advance");
  await shot("graph");
  await p.getByLabel("Focus on a topic").selectOption("TypeScript");
  await click(".advance");
  await shot("query");
  assert.match(await p.locator(".inspector h3").innerText(), /TypeScript/i);
  await click(".advance");
  await shot("end");
  await p.goBack();
  await wait("query");
  await p.keyboard.press("Escape");
  await wait("core");
  await press("Open index");
  await shot("core", "index");
  await press("Close index");
  await click(".explode");
  await shot("core", "open");
  await p.setViewportSize({ width: 390, height: 844 });
  await shot("core", "phone-open");
  await click(".explode");
  await shot("core", "phone");
  await click(".begin");
  await shot("mail", "phone-mail");
  await click(".advance");
  await shot("property", "phone-property");
  await click(".advance");
  await shot("projects", "phone-projects");
  await click(".advance");
  await shot("vault", "phone-award");
  await click(".advance");
  await shot("graph", "phone-graph");
  await click(".advance");
  await shot("query", "phone-query");
  await audit("phone-query");
  await click(".advance");
  await shot("end", "phone-end");
  await click(".advance");
  await wait("core");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
