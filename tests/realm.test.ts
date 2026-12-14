import { test } from "node:test";
import assert from "node:assert/strict";
import { atlas, cycle, numeral } from "../src/realm/atlas";
import { readArchive } from "../src/realm/Oracle";
import { pages } from "../src/content";

test("all chambers can be reached by either portal", () => {
  assert.equal(atlas.length, numeral.length);
  assert.deepEqual(
    atlas.map((h) => h.items.length),
    [3, 3, 6, 7, 1, 0],
  );
  for (const side of [1, -1]) {
    const route = atlas.map((_, i) => atlas[cycle(i * side, atlas.length)].id);
    assert.equal(new Set(route).size, atlas.length);
    assert.equal(cycle(side * atlas.length, atlas.length), 0);
  }
});
test("inscriptions link to a source or a published page", () => {
  for (const h of atlas) {
    for (const entry of h.items) {
      if (entry.route) assert.ok(pages.includes(entry.route));
      if (entry.source) assert.equal(new URL(entry.source).protocol, "https:");
      if (entry.facts) assert.ok(entry.facts.every((f) => f.includes(" — ")));
    }
  }
});
test("the Oracle gives project references and declines unknown topics", () => {
  assert.equal(
    readArchive("Where did Shubham intern?")?.url,
    "/experience/gydexp",
  );
  assert.equal(
    readArchive("What did he win for DevSnap?")?.title,
    "Adobe Express",
  );
  assert.match(
    readArchive("HunarSetu")!.url!,
    /github.com\/Immortal-CyberGuy\/HunarSetu/,
  );
  assert.equal(readArchive("Socket.IO")?.url, "/work/legalsetu");
  assert.equal(readArchive("phone number"), undefined);
  assert.equal(readArchive("where is he living?"), undefined);
});
