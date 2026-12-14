import { preview } from "vite";
import { launch } from "./browser.mjs";
import { copyFile, mkdir } from "node:fs/promises";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await launch();
try {
  const base = server.resolvedUrls.local[0];
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
  page.on("pageerror", console.error);
  await page.goto(base + "resume/");
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: "public/Shubham-Garg-Resume.pdf",
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
  });
  await page.goto(base);
  await page.addStyleTag({
    content:
      ".hero{height:630px;min-height:0;padding:0}.stage{height:570px}.hero h1{font-size:112px}header,.actions,.socials,.render-toggle,.hint,.controlbar{display:none!important}",
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public/share.png" });
  for (const file of ["share.png", "Shubham-Garg-Resume.pdf"])
    await copyFile("public/" + file, "dist/" + file);
  await mkdir("test-results", { recursive: true });
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(base);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "test-results/initial-" + width + ".png" });
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
