import { createServer } from "vite";
import { launch } from "./browser.mjs";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
const server = await createServer({
  server: { host: "127.0.0.1", hmr: false },
});
await server.listen();
const browser = await launch();
try {
  const base = server.resolvedUrls.local[0];
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  page.on("pageerror", console.error);
  const files = ["share.png", "sg.svg", "third-party-notices.txt"];
  if (!process.argv.includes("--realm-only")) {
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
    await page.waitForSelector(".realm-canvas[data-ready]");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(2100);
    await page.getByRole("button", { name: "Pause motion" }).click();
    await page.waitForTimeout(200);
  }
  await opening();
  // Reuse the actual in-world mark, with heavier linework at favicon scale.
  const favicon = await page.locator(".identity .crest").evaluate((svg) => {
    const mark = svg.cloneNode(true);
    mark.querySelector("g").setAttribute("stroke-width", "2.6");
    mark.querySelector("circle").setAttribute("stroke-width", "1.55");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-9 -5 70 70" fill="none" color="#f5d695"><rect x="-9" y="-5" width="70" height="70" rx="13" fill="#080c16"/>${mark.innerHTML}</svg>\n`;
  });
  await writeFile("public/sg.svg", favicon);
  await page.addStyleTag({
    content: `
      .realm .mast,.realm .foot,.realm .enter{display:none!important}
      .realm .prologue{top:65%;gap:23px;animation:none!important}
      .realm .prologue h1{font-size:75px}
      .realm .prologue::after{content:"The Immortal Realm";font:500 20px var(--serif);color:var(--gold);letter-spacing:.32em;padding-left:.32em}
      `,
  });
  await page.evaluate(() => document.fonts.ready);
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
