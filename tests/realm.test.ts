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
      for (const url of [entry.route, entry.source]) {
        if (!url) continue;
        if (url.startsWith("/")) assert.ok(pages.includes(url.split("#")[0]));
        else assert.equal(new URL(url).protocol, "https:");
      }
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
test("summer results and engineering answers preserve their distinct context", () => {
  assert.match(
    readArchive("Which three hackathons?")!.text,
    /CodeClash.*fifth at AlgoVerse.*Hack-A-Tone/,
  );
  assert.match(readArchive("CodeClash")!.text, /Special jury/);
  assert.match(readArchive("AlgoVerse")!.text, /Fifth place/);
  assert.match(readArchive("BharatVeer")!.text, /174 teams/);
  assert.match(readArchive("internship")!.text, /August 2025 to March 2026/);
  assert.equal(
    readArchive("hotel email agent")?.url,
    "/experience/gydexp#email",
  );
  assert.equal(readArchive("PMS")?.url, "/experience/gydexp#property");
  assert.equal(
    readArchive("PatchWitness")?.url,
    "https://github.com/Immortal-CyberGuy/patchwitness-coding-task-factory",
  );
});
