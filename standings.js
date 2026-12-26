import { randomUUID } from "node:crypto";
import { valid } from "./game.js";
export function ranks(rows) {
  const bins = Array(216).fill(0);
  for (const { x, y } of rows)
    bins[
      Math.min(11, Math.floor(y * 12)) * 18 + Math.min(17, Math.floor(x * 18))
    ]++;
  const center = rows.reduce(
    ([x, y], p) => [x + p.x / rows.length, y + p.y / rows.length],
    [0, 0],
  );
  const list = rows
    .map(({ token, name, x, y }) => {
      const distance = Math.hypot(x - center[0], y - center[1]);
      return {
        token,
        name,
        score:
          rows.length < 2
            ? null
            : Math.round(100 * (1 - distance / Math.SQRT2)),
      };
    })
    .sort((a, b) => b.score - a.score);
  let rank = 1;
  list.forEach((v, i) => {
    if (i && v.score !== list[i - 1].score) rank = i + 1;
    v.rank = v.score === null ? null : rank;
  });
  return { bins, list };
}
export function dailyHandler(db, library) {
  db.exec(`CREATE TABLE IF NOT EXISTS picks(day INTEGER, token TEXT, name TEXT, x REAL,y REAL,PRIMARY KEY(day,token));
 CREATE TABLE IF NOT EXISTS schedule(day INTEGER PRIMARY KEY,scene INTEGER);`);
  let cache;
  return (req, res) => {
    const day = Math.floor(Date.now() / 86400000);
    const token =
      req.headers.cookie?.match(/(?:^|; )twinly=([a-f0-9-]{36})(?:;|$)/)?.[1] ||
      randomUUID();
    res.cookie("twinly", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 86400000 * 2,
    });
    res.set("Cache-Control", "private, no-store");
    if (cache?.day !== day) {
      db.prepare("DELETE FROM picks WHERE day<?").run(day);
      db.prepare("INSERT OR IGNORE INTO schedule VALUES(?,?)").run(
        day,
        day % library.length,
      );
      const { scene } = db
        .prepare("SELECT scene FROM schedule WHERE day=?")
        .get(day);
      cache = { day, scene, q: library[scene][Math.floor(day / 100) % 4] };
    }
    if (req.method === "POST") {
      const { answer, day: played, name } = req.body || {};
      if (day !== played || !valid(0, answer)) return res.sendStatus(400);
      const nick =
        typeof name === "string" && name.trim()
          ? name.trim().slice(0, 18)
          : "Guest";
      db.prepare("INSERT OR IGNORE INTO picks VALUES(?,?,?,?,?)").run(
        day,
        token,
        nick,
        ...answer,
      );
      cache.results = null;
    }
    const mine = db
      .prepare("SELECT x,y FROM picks WHERE day=? AND token=?")
      .get(day, token);
    const { scene, q } = cache;
    if (!mine) return res.json({ day, scene, q });
    cache.results ??= ranks(
      db.prepare("SELECT * FROM picks WHERE day=? ORDER BY rowid").all(day),
    );
    const { bins, list } = cache.results;
    const publicRow = ({ name, score, rank, token: id }) => ({
      name,
      score,
      rank,
      you: id === token,
    });
    return res.json({
      day,
      scene,
      q,
      bins,
      total: list.length,
      answer: [mine.x, mine.y],
      me: publicRow(list.find((v) => v.token === token)),
      top: list.slice(0, 10).map(publicRow),
    });
  };
}
