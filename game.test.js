import test from "node:test";
import assert from "node:assert/strict";
import { score, valid, deck } from "./game.js";

test("each cycle includes all modes and avoids recent scenes", () => {
  const d = deck([1, 2]);
  assert.equal(new Set(d.slice(0, 6).map((v) => v.m)).size, 6);
  assert.equal(new Set(d.map((v) => v.q)).size, 30);
  assert.ok(d.filter((v) => v.m === 0).every((v) => ![1, 2].includes(v.scene)));
});
test("perfect matches and input validation", () => {
  const examples = [
    [0.1, 0.2],
    "#ffaa33",
    10,
    "Rock",
    [
      [0, 0],
      [1, 1],
    ],
    42,
  ];
  examples.forEach((v, m) => {
    assert.ok(valid(m, v));
    assert.equal(score(m, v, v), 100);
    assert.ok(!valid(m, null));
  });
  assert.equal(score(5, 69, 72), 97);
  assert.equal(score(3, " Mango ", "mango"), 100);
  assert.equal(score(0, [1, 0], [0, 1]), 0);
  assert.ok(
    !valid(4, [
      [0, 0],
      [1, 2],
    ]),
  );
  assert.ok(!valid(5, 101));
});
