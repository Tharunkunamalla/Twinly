import express from "express";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { Server } from "socket.io";
import { deck, evaluate, valid, counts } from "./game.js";
const app = express(),
  http = createServer(app),
  io = new Server(http, { maxHttpBufferSize: 40000 });
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { dailyHandler } from "./standings.js";
import { growth } from "./growth.js";
import { scenes } from "./catalog.js";
const dir = process.env.TWINLY_DATA || ".cache";
mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(join(dir, "twinly.sqlite"));
db.exec("PRAGMA journal_mode=WAL");
const library = scenes.slice();
const queue = growth(db, library);
app.use("/daily", express.json({ limit: "1kb" }), dailyHandler(db, library));
app.get("/generated/:id.webp", (req, res) => {
  const image = queue.image(Number(req.params.id));
  if (!image) return res.sendStatus(404);
  res.type("image/webp").send(Buffer.from(image));
});
if (process.argv.includes("--dev")) {
  const vite = await import("vite");
  app.use(
    (
      await vite.createServer({
        server: { middlewareMode: true, hmr: { server: http } },
      })
    ).middlewares,
  );
} else app.use(express.static("dist"));
const rooms = new Map();
function send(r) {
  r.players.forEach((p, i) =>
    p.socket.emit("state", {
      code: r.code,
      me: i,
      names: r.players.map((x) => x.name),
      limit: r.limit,
      phase: r.phase,
      round: r.round,
      challenge: r.challenge,
      locked: r.players.map((x) => x.answer !== undefined),
      answers:
        r.phase === "reveal" ? r.players.map((x) => x.answer) : undefined,
      scores: r.scores,
      ready: r.players.map((x) => x.ready),
    }),
  );
}
function next(r) {
  if (!r.pool.length)
    r.pool = deck(
      r.players.flatMap((p) => p.recent),
      library,
    );
  r.challenge =
    r.round === 6
      ? {
          m: 0,
          kind: "seat",
          advanced: true,
          q: "Which seat would you choose for movie night?",
        }
      : r.pool.shift();
  r.phase = "play";
  r.round++;
  for (const p of r.players) {
    if (r.challenge.scene != null)
      p.recent = [r.challenge.scene, ...p.recent].slice(0, 25);
    delete p.answer;
    p.ready = false;
  }
  send(r);
}
io.on("connection", (socket) => {
  let room, player;
  const fail = (s) => socket.emit("problem", s);
  socket.on("enter", (data) => {
    if (room || !data) return;
    const { name, code, type, recent } = data;
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 18 ||
      !Array.isArray(recent)
    )
      return fail("Check your nickname.");
    if (code) {
      const r = rooms.get(code);
      if (!r || r.players.length !== 1)
        return fail(
          "Room unavailable. Check the code or ask for a fresh link.",
        );
      room = r;
    } else {
      if (!Number.isInteger(type) || counts[type] === undefined)
        return fail("Choose a game length.");
      let id;
      do {
        id = randomBytes(3).toString("hex").toUpperCase();
      } while (rooms.has(id));
      room = {
        code: id,
        players: [],
        limit: counts[type],
        phase: "lobby",
        round: 0,
        scores: [],
        pool: [],
      };
      rooms.set(id, room);
    }
    player = {
      socket,
      name: name.trim(),
      recent: recent.slice(0, 25).filter(Number.isInteger),
      ready: false,
      detach: () => {
        room = null;
      },
    };
    room.players.push(player);
    if (room.players.length === 2) next(room);
    else send(room);
  });
  socket.on("answer", (round, a) => {
    if (
      room?.phase !== "play" ||
      room.round !== round ||
      player.answer !== undefined ||
      !valid(room.challenge, a)
    )
      return;
    player.answer = a;
    if (room.players.every((p) => p.answer !== undefined)) {
      room.phase = "reveal";
      const m = room.challenge.m;
      room.scores.push({
        m,
        ...evaluate(room.challenge, ...room.players.map((p) => p.answer)),
      });
    }
    send(room);
  });
  socket.on("ready", (round) => {
    if (
      !room ||
      round !== room.round ||
      !["reveal", "result"].includes(room.phase) ||
      player.ready
    )
      return;
    player.ready = true;
    if (!room.players.every((p) => p.ready)) return send(room);
    if (room.phase === "result") {
      room.round = 0;
      room.scores = [];
      room.pool = [];
    } else if (room.round === room.limit) return finish();
    next(room);
  });
  function finish() {
    room.phase = "result";
    if (room.round >= 5)
      setImmediate(() => {
        try {
          queue.complete();
        } catch (e) {
          console.error(e.message);
        }
      });
    room.players.forEach((p) => (p.ready = false));
    send(room);
  }
  socket.on("finish", () => {
    if (room?.phase === "reveal" && !room.limit) finish();
  });
  function leave() {
    if (!room) return;
    rooms.delete(room.code);
    for (const p of room.players)
      if (p !== player) {
        p.detach();
        p.socket.emit("ended");
      }
    room = null;
  }
  socket.on("leave", () => {
    leave();
    socket.emit("ended", true);
  });
  socket.on("disconnect", leave);
});
http.listen(process.env.PORT || 3000, () => console.log("Twinly ready"));
