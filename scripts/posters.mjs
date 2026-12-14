import { createServer } from "vite";
import { launch } from "./browser.mjs";
import { writeFile } from "node:fs/promises";
const server = await createServer({ server: { host: "127.0.0.1" } });
await server.listen();
const browser = await launch();
try {
  const page = await browser.newPage({
    viewport: { width: 740, height: 710 },
    deviceScaleFactor: 2,
  });
  page.on("pageerror", console.error);
  await page.route("**/sandbox", (r) =>
    r.fulfill({ contentType: "text/html", body: "<html><body></body></html>" }),
  );
  await page.goto(server.resolvedUrls.local[0] + "sandbox");
  for (let i = 0; i < 3; i++) {
    const data = await page.evaluate(async (i) => {
      const { mountScene } = await import("/src/scene.ts");
      const doc = document;
      const el = doc.createElement("canvas");
      document.documentElement.replaceChildren(el);
      el.style.cssText = "display:block;width:740px;height:710px;";
      const {dispose} = mountScene(
        el,
        i,
        () => {},
        () => {},
      );
      const url = await new Promise((res, rej) => {
        const t = setTimeout(() => rej("render timeout"), 12000);
        const obs = new MutationObserver(() => {
          if (el.dataset.ready && el.width === 1480) {
            clearTimeout(t);
            obs.disconnect();
            res(el.toDataURL("image/webp", 0.95));
          }
        });
        obs.observe(el, { attributes: true });
      });
      dispose();
      return url;
    }, i);
    await writeFile(
      "public/scene-" + i + ".webp",
      Buffer.from(data.split(",")[1], "base64"),
    );
  }
} finally {
  await browser.close();
  await server.close();
}
