import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { io } from "socket.io-client";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";

function answer(c) {
  switch (c.kind) {
    case "time":
      return c.target;
    case "choice":
    case "shade":
    case "maze":
      return 0;
    case "glass":
      return 0.5;
    case "trees":
    case "room":
      return [
        [0.2, 0.25],
        [0.5, 0.5],
        [0.8, 0.75],
      ];
    case "pizza":
      return [
        [0.22, 0.5],
        [0.78, 0.5],
      ];
    case "path":
      return [
        [0.08, 0.5],
        [0.08, 0.05],
        [0.92, 0.05],
        [0.92, 0.5],
      ];
    case "draw":
    case "mirror":
      return [
        [0.5, 0.2],
        [0.8, 0.5],
        [0.5, 0.8],
      ];
    default:
      return [0.5, 0.5];
  }
}
test(
  "independent rounds, private answers, rematch and timer expiry",
  { timeout: 55000 },
  async (t) => {
    const dir = mkdtempSync(join(process.cwd(), "twinly-test-"));
    process.env.TWINLY_DATA = dir;
    process.env.TWINLY_AI = "disabled";
    process.env.PORT = "0";
    const { http, io: server, db } = await import("./server.js");
    if (!http.listening) await once(http, "listening");
    const url = "http://127.0.0.1:" + http.address().port;
    const a = io(url),
      b = io(url);
    t.after(async () => {
      a.disconnect();
      b.disconnect();
      await server.close();
      db.close();
      rmSync(dir, { recursive: true, force: true });
    });
    const seen = [];
    b.on("comparison", (v) => seen.push(v));
    let slow;
    b.on("state", (s) => {
      slow = s;
      assert.equal(s.answers, undefined);
    });
    const state = async (socket) => (await once(socket, "state"))[0];
    a.emit("enter", { name: "First", type: 0, recent: [] });
    const { code } = await state(a);
    b.emit("enter", { name: "Second", code, recent: [] });
    let [fast] = await Promise.all([state(a), state(b)]);
    const rounds = [];
    for (let i = 1; i <= 5; i++) {
      rounds.push(fast.challenge);
      a.emit("answer", fast.match, i, answer(fast.challenge));
      fast = await state(a);
    }
    assert.equal(fast.phase, "review");
    assert.equal(slow.round, 1);
    assert.equal(seen.length, 0);
    for (let i = 1; i <= 5; i++) {
      assert.deepEqual(slow.challenge, rounds[i - 1]);
      b.emit("answer", slow.match, i, answer(slow.challenge));
      slow = await state(b);
      assert.equal(seen.length, i);
      assert.equal(seen.at(-1).value, 100);
    }
    assert.equal(slow.phase, "result");
    a.emit("ready", 5);
    await state(b);
    b.emit("ready", 5);
    const restarted = await state(b);
    assert.equal(restarted.match, 2);
    assert.equal(restarted.round, 1);
    b.emit("draft", 2, 1, answer(restarted.challenge));
    const [expired] = await once(b, "comparison");
    assert.equal(expired.value, null);
    assert.equal(expired.answers[0], null);
    assert.deepEqual(expired.answers[1], answer(restarted.challenge));
  },
);
