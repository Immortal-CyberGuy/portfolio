import { launch } from "./browser.mjs";
import { createServer } from "vite";
import { mkdir } from "node:fs/promises";
const server = await createServer({ server: { host: "127.0.0.1" } });
await server.listen();
const b = await launch();
const dir = "test-results/realm";
await mkdir(dir, { recursive: true });
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("console", (m) => {
    if (["error", "warning"].includes(m.type()))
      console.log(m.text().slice(0, 1300));
  });
  p.on("pageerror", (e) => console.log("ERROR", e));
  await p.goto(server.resolvedUrls.local[0], { waitUntil: "networkidle" });
  await p
    .waitForSelector("canvas[data-ready]", { timeout: 15000 })
    .catch(() => console.log("Missing canvas"));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1800);
  async function shot(name) {
    await p.screenshot({ path: dir + "/" + name + ".jpg", quality: 92 });
  }
  await shot("opening");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(1250);
  await shot("phone");
  await p.setViewportSize({ width: 1280, height: 720 });
  await p.waitForTimeout(1100);
  await shot("wide");
  await p.locator("button.enter").click({ timeout: 4000 });
  await p.waitForTimeout(1300);
  await shot("gate");
} finally {
  await b.close();
  await server.close();
}
