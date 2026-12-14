import { createServer } from "vite";
import { launch } from "./browser.mjs";
import { copyFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
const server = await createServer({
  server: { host: "127.0.0.1", hmr: false },
});
await server.listen();
const browser = await launch();
try {
  const base = server.resolvedUrls.local[0];
  const page = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 1200, height: 630 },
  });
  page.on("pageerror", console.error);
  const files = ["share.png", "sg.svg", "third-party-notices.txt"];
  if (!process.argv.includes("--art-only")) {
    await page.goto(base + "resume/");
    await page.waitForSelector(".resume h1");
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({
      path: "public/Shubham-Garg-Resume.pdf",
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
    });
    files.push("Shubham-Garg-Resume.pdf");
  }
  async function opening() {
    await page.goto(base, { waitUntil: "networkidle" });
    await page.waitForSelector("canvas[data-mode=core]", { timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
  }
  await opening();
  await page.screenshot({ path: "public/share.png" });
  if (existsSync("dist"))
    for (const file of files) await copyFile("public/" + file, "dist/" + file);
  await mkdir("test-results", { recursive: true });
  await page.setContent(
    '<body style="background:#edece4"><img src="/sg.svg" width="140"><img src="/sg.svg" width="32"><img src="/sg.svg" width="16"></body>',
  );
  await page.screenshot({
    path: "test-results/crest.png",
    clip: { x: 0, y: 0, width: 224, height: 154 },
  });
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await opening();
    await page.screenshot({ path: "test-results/initial-" + width + ".png" });
  }
} finally {
  await browser.close();
  await server.close();
}
