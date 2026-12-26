import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { scenes, sceneStyle } from "./catalog.js";
import { ranks } from "./standings.js";
import { growth } from "./growth.js";
import { deck } from "./game.js";
import sharp from "sharp";
import { readFile } from "node:fs/promises";

test("100 unique starter tiles, each with four questions", async () => {
  assert.equal(scenes.length, 100);
  assert.equal(new Set(scenes.flat()).size, 400);
  const seen = new Set();
  for (const [id, q] of scenes.entries()) {
    assert.equal(q.length, 4);
    const file = sceneStyle(id).backgroundImage.slice(5, -1);
    const slot = id < 4 ? id : (id - 4) % 16;
    const width = id < 4 ? 768 : 384,
      height = (width * 2) / 3,
      n = id < 4 ? 2 : 4;
    const bytes = await sharp("public/" + file)
      .extract({
        left: width * (slot % n),
        top: height * Math.floor(slot / n),
        width,
        height,
      })
      .resize(16)
      .raw()
      .toBuffer();
    seen.add(bytes.toString("hex"));
  }
  assert.equal(seen.size, 100);
});
test("tied rankings and heatmap edges", () => {
  const rows = [0, 1, 0.5].map((x) => ({ x, y: 1 }));
  const { list, bins } = ranks(rows);
  assert.deepEqual(
    list.map((v) => v.rank),
    [1, 2, 2],
  );
  assert.equal(bins[215], 1);
  assert.equal(ranks(rows.slice(0, 1)).list[0].score, null);
});
test("generation never blocks play, rejects duplicates and limits attempts", async () => {
  const db = new DatabaseSync(":memory:"),
    library = scenes.slice();
  let release,
    calls = 0;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  const queue = growth(db, library, {
    enabled: true,
    monthly: 3,
    render: async () => {
      calls++;
      if (calls === 3) throw Error("simulated outage");
      await gate;
      return readFile("public/scenes.png");
    },
  });
  const games = (n) => {
    for (let i = 0; i < n; i++) queue.complete();
  };
  games(9);
  await queue.work();
  assert.equal(calls, 0);
  games(1);
  const pending = queue.work();
  assert.equal(calls, 1);
  assert.equal(deck([], library).length, 30);
  assert.equal(library.length, 100);
  release();
  await pending;
  assert.equal(library.length, 101);
  assert.equal(library[100].length, 4);
  assert.equal(deck([], library).find((v) => !v.m).scene, 100);
  assert.equal((await sharp(queue.image(100)).metadata()).format, "webp");
  for (let i = 0; i < 3; i++) {
    games(10);
    await queue.work();
  }
  assert.equal(calls, 3);
  assert.equal(library.length, 101);
  assert.equal(
    db.prepare("select count(*) n from jobs where state='failed'").get().n,
    2,
  );
  const restored = scenes.slice();
  growth(db, restored, { enabled: false });
  assert.deepEqual(restored, library);
});
