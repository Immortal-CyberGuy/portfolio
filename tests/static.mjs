import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const root = "dist";
const routes = [
  "/",
  "/resume",
  "/recruiter",
  "/work/devsnap",
  "/work/legalsetu",
  "/experience/gydexp",
];
const html = Object.fromEntries(
  routes.map((p) => [p, readFileSync(join(root, p, "index.html"), "utf8")]),
);
let count = 0;
for (const [path, text] of Object.entries(html)) {
  assert.match(text, /<h1[ >]/);
  assert.doesNotMatch(
    text,
    /linkedin\.com\/in\/(?!real-shubham-garg\/)|@gmail|mailto:|tel:|95%\+|shubham_resume_nsut|550\+/i,
  );
  for (const [, link] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (link.startsWith("https://")) continue;
    const [dest, hash] = link.split("#");
    const route = dest || path;
    assert.ok(
      html[route] || existsSync(join(root, route)),
      path + " → " + link,
    );
    if (hash)
      assert.ok(
        html[route]?.includes('id="' + hash + '"'),
        path + " → " + link,
      );
    count++;
  }
}
assert.equal(
  new Set(
    Object.values(html).map((page) => page.match(/<title>(.*?)<\/title>/)[1]),
  ).size,
  routes.length,
);
console.log(count + " internal references checked.");
for (const [path, anchors] of [
  ["/experience/gydexp", ["email", "property", "demo", "deposits"]],
  ["/recruiter", ["awards", "summer2025", "github"]],
]) {
  for (const anchor of anchors)
    assert.ok(html[path].includes('id="' + anchor + '"'), path + "#" + anchor);
}
