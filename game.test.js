import test from "node:test";
import assert from "node:assert/strict";
import { deck, evaluate, valid } from "./game.js";
const score = (kind, a, b) => evaluate({ kind, target: 10 }, a, b).value;
test("all challenges in Deep Sync, skipping recent scenes", () => {
  const d = deck([1, 2]);
  assert.equal(new Set(d.slice(0, 19).map((v) => v.m)).size, 7);
  assert.equal(new Set(d.map((v) => v.q)).size, 30);
  assert.ok(d.filter((v) => v.m === 0).every((v) => ![1, 2].includes(v.scene)));
  for (const c of d) assert.equal(valid(c, null), false);
});
test("fixed choices only, normalized timing, distance and fill levels", () => {
  for (const c of deck().filter((c) => c.options)) {
    assert.equal(valid(c, "Flight"), false);
    assert.equal(valid(c, 0), true);
    assert.equal(valid(c, c.options.length), false);
    assert.equal(score(c.kind, 0, 1), 0);
  }
  assert.equal(score("time", 9.8, 10), 96);
  assert.equal(score("glass", 0.4, 0.5), 80);
  assert.equal(score("spot", [1, 0], [0, 1]), 0);
  assert.equal(valid({ kind: "seat" }, [0.01, 0.33]), false);
});
test("placement scoring respects item identity, not tree order", () => {
  const pts = [
    [0.2, 0.2],
    [0.5, 0.5],
    [0.8, 0.8],
  ];
  const reverse = pts.slice().reverse();
  assert.equal(score("trees", pts, reverse), 100);
  assert.ok(score("room", pts, reverse) < 60);
  assert.equal(valid({ kind: "trees" }, [pts[0], pts[0], pts[1]]), false);
});
test("cuts and drawings are independent of stroke direction", () => {
  const line = [
    [0.22, 0.5],
    [0.78, 0.5],
  ];
  assert.equal(score("pizza", line, line.slice().reverse()), 100);
  assert.equal(
    score("pizza", line, [
      [0.5, 0.08],
      [0.5, 0.92],
    ]),
    30,
  );
  assert.equal(score("draw", line, [line[1], [0.5, 0.5], line[0]]), 100);
  assert.ok(
    score("draw", line, [
      [0.22, 0.05],
      [0.78, 0.05],
    ]) < 30,
  );
});
test("routes cannot jump over rocks and mirrored lines stay on the right", () => {
  const path = { kind: "path" };
  const a = [0.08, 0.5],
    b = [0.92, 0.5];
  assert.equal(valid(path, [a, b]), false);
  assert.equal(valid(path, [a, [0.08, 0.06], [0.92, 0.06], b]), true);
  assert.equal(valid({ kind: "mirror" }, [a, b]), false);
});
