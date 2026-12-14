import test from "node:test";
import assert from "node:assert/strict";
import { mailTrace, samples, advance } from "../src/system/trace";
import { propertyTrace } from "../src/system/trace";
import { neighborhood, answer } from "../src/system/data";
import {
  bank,
  bankSize,
  projectsByName,
  connections,
  skillNames,
  archiveTitles,
} from "../src/system/skills";
import { trophies } from "../src/system/data";

test("Project and skill lookups are disjoint, complete and reversible", () => {
  assert.equal(new Set(skillNames).size, skillNames.length);
  for (const name of [...skillNames, ...projectsByName.map((p) => p.name)]) {
    const links = connections(name);
    assert.ok(links.length > 0, name);
    assert.equal(new Set(links).size, links.length);
    for (const other of links) {
      assert.notEqual(skillNames.includes(name), skillNames.includes(other));
      assert.ok(connections(other).includes(name), name + " / " + other);
    }
    const pages = Math.ceil(links.length / bankSize);
    assert.deepEqual(
      Array.from({ length: pages }, (_, i) => bank(name, i).slice(1)).flat(),
      links,
    );
  }
  assert.deepEqual(connections("Redis"), ["Email agent", "LegalSetu"]);
  assert.deepEqual(connections("TypeScript"), [
    "DevSnap",
    "LegalSetu",
    "Property platform",
  ]);
  assert.equal(archiveTitles.length, trophies.length);
  for (const [, project] of archiveTitles)
    if (project) assert.ok(connections(project).length);
});
import {
  layers,
  locationFor,
  modes,
  nextMode,
  parseLocation,
} from "../src/system/chapters";

test("Exploded layers, story steps and shareable routes stay in sync", () => {
  assert.deepEqual(layers.map(({ id }) => id).reverse(), modes.slice(1, -1));
  for (const mode of modes) {
    assert.equal(nextMode(nextMode(mode), -1), mode);
    for (const guided of [true, false]) {
      assert.deepEqual(parseLocation(locationFor(mode, guided)), {
        mode,
        guided: mode !== "core" && guided,
      });
    }
  }
  assert.equal(parseLocation("#story/missing").mode, "core");
});

test("All denied requests stop before the tenant database and publisher", () => {
  for (const a of [0, 1])
    for (const b of [0, 1])
      for (const staff of [true, false])
        for (const remind of [true, false]) {
          const result = propertyTrace(a, b, staff, remind);
          assert.equal(result.blocked, a !== b || (!staff && remind));
          if (result.blocked) {
            assert.deepEqual(result.path.slice(1), [2, 4]);
            assert.doesNotMatch(JSON.stringify(result), /HH-018|LH-051/);
          } else
            assert.deepEqual(result.path.slice(-3), b ? [5, 8, 7] : [3, 6, 7]);
        }
});
test("Redis connects two systems and has a pinned source", () => {
  assert.deepEqual(neighborhood("Redis"), [
    "Redis",
    "Email agent",
    "LegalSetu",
  ]);
  assert.match(answer("Explain Redis").url, /advoTalkRedis/);
});
test("Reservation, service, new and remembered threads follow different paths", () => {
  const booking = mailTrace(samples[0], false);
  assert.deepEqual(booking.path, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.match(booking.stages.at(-1)!.detail, /2 night/);
  assert.equal(mailTrace(samples[1], true).blocked, false);
  assert.equal(mailTrace(samples[1], false).blocked, true);
  assert.equal(mailTrace(samples[2], true).path.at(-1), 9);
  assert.deepEqual(mailTrace(samples[3], false).path, [0, 1, 2, 3, 6, 7, 8]);
  assert.equal(mailTrace("Cancel my room", true).blocked, true);
  assert.equal(mailTrace("Room for 8 nights from 12 May", false).blocked, true);
});
test("Pause, seek, stop, replay", () => {
  const end = advance({ i: 7, running: true }, "tick", 9);
  assert.deepEqual(end, { i: 8, running: false });
  const start = advance(end, "play", 9);
  assert.equal(start.i, 0);
  assert.equal(advance(start, 9, 9).i, 8);
  assert.equal(advance(advance(start, "pause", 9), "tick", 9).i, 0);
});
