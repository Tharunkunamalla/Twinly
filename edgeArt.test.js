import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { edgeArt } from "./edgeArt.js";
import { scenes } from "./catalog.js";

test("edge generation keeps four questions per image and a durable daily limit", async (t) => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const storage = {
    sql: {
      exec(query, ...args) {
        if (query.startsWith("CREATE")) return db.exec(query);
        return db.prepare(query).all(...args);
      },
    },
    setAlarm: (time) => {
      storage.next = time;
    },
    getAlarm: () => storage.next ?? null,
  };
  let calls = 0;
  const ai = {
    async run(model, options) {
      assert.ok(options.multipart.body);
      const bytes = Buffer.alloc(8192, ++calls);
      bytes[0] = 255;
      bytes[1] = 216;
      return { image: bytes.toString("base64") };
    },
  };
  const library = scenes.slice();
  const art = edgeArt(storage, ai, library);
  await art.start();
  for (let i = 0; i < 21; i++) await art.alarm();
  assert.equal(calls, 20);
  assert.equal(library.length, 120);
  assert.ok(library.slice(100).every((q) => new Set(q).size === 4));
  const restored = scenes.slice();
  const resumed = edgeArt(storage, ai, restored);
  await resumed.alarm();
  assert.equal(calls, 20);
  assert.deepEqual(restored, library);
  assert.equal(resumed.image(100).headers.get("Content-Type"), "image/jpeg");
  assert.equal(resumed.image(120).status, 404);
  db.exec("DELETE FROM generation");
  const blocked = edgeArt(
    storage,
    {
      run: () => {
        calls++;
        throw Error("429");
      },
    },
    scenes.slice(),
  );
  await blocked.alarm();
  await blocked.alarm();
  assert.equal(calls, 21);
});
