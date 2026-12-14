import { test } from "node:test";
import assert from "node:assert/strict";
import {
  work,
  lookup,
  profile,
  cleanPath,
  pages,
  awards,
} from "../src/content";
test("portfolio facts are unique and link to known destinations", () => {
  assert.equal(new Set(work.map((p) => p.id)).size, work.length);
  assert.equal(new Set(pages).size, pages.length);
  for (const item of work) {
    assert.equal(item.steps.length, item.detail.length);
    assert.equal(cleanPath(item.path + "/"), item.path);
    assert.equal(item.steps.length, 3);
    for (const [, url] of item.links)
      assert.ok(
        url.startsWith("https://") || pages.includes(url.split("#")[0]),
      );
  }
  assert.equal(cleanPath("/"), "/");
});
test("local answers are sourced and fall back on unknown questions", () => {
  assert.equal(lookup("internship")?.url, "/experience/gydexp");
  assert.equal(lookup("What did you build with Adobe?")?.url, "/work/devsnap");
  assert.equal(lookup("What awards have you won?")?.url, "/recruiter#awards");
  assert.equal(lookup("What is your phone number?"), undefined);
});
test("avoid private data and unresolved metrics", () => {
  assert.doesNotMatch(
    JSON.stringify([work, profile, awards]),
    /mailto:|tel:|@|95%|550\+|1,200|15\+|linkedin\.com\/in\/(?!real-shubham-garg\/)/,
  );
});
