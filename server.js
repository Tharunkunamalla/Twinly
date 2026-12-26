import express from "express";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { Server } from "socket.io";
import { deck, evaluate, valid, counts, modes } from "./game.js";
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
const waiting = new Map();
let pending;
function publish() {
  if (pending) return;
  pending = setImmediate(() => {
    pending = null;
    const games = Object.fromEntries(
      [-1, ...modes.keys()].map((i) => [i, { waiting: 0, playing: 0 }]),
    );
    const privatePlayers = counts.map(() => 0);
    for (const r of rooms.values()) {
      if (r.phase === "result") continue;
      if (r.mode === undefined)
        privatePlayers[counts.indexOf(r.original)] += r.players.length;
      else
        games[r.mode][r.phase === "search" ? "waiting" : "playing"] +=
          r.players.length;
    }
    io.emit("presence", {
      online: io.sockets.sockets.size,
      games,
      privatePlayers,
    });
  });
}
const seconds = {
  choice: 10,
  shade: 10,
  spot: 18,
  seat: 16,
  center: 10,
  glass: 12,
  pizza: 18,
  maze: 16,
  path: 30,
  trees: 22,
  room: 30,
  draw: 35,
  mirror: 40,
};
function send(r, only) {
  r.players.forEach((p, i) => {
    if (only && p !== only) return;
    const phase = r.phase === "play" && p.done ? "review" : r.phase;
    p.socket.emit("state", {
      code: r.mode === undefined ? r.code : undefined,
      mode: r.mode,
      me: i,
      names: r.players.map((x) => x.name),
      limit: r.limit,
      phase,
      round: p.index + 1,
      challenge: phase === "play" ? r.rounds[p.index].challenge : null,
      remaining: Math.max(0, p.deadline - Date.now()),
      duration: p.duration,
      scores: r.scores,
      ready: r.players.map((x) => x.ready),
      match: r.match,
      endless: r.endless,
    });
  });
}
function begin(r, p) {
  clearTimeout(p.timer);
  p.draft = null;
  if (r.limit && p.index >= r.limit) {
    p.done = true;
    p.index = r.limit - 1;
    return;
  }
  if (!r.rounds[p.index]) {
    if (!r.pool.length)
      r.pool = deck(
        r.players.flatMap((x) => x.recent),
        library,
        r.mode,
      );
    const challenge =
      p.index === 6 && (r.mode ?? -1) <= 0
        ? {
            m: 0,
            kind: "seat",
            advanced: true,
            q: "Which seat would you choose for movie night?",
          }
        : r.pool.shift();
    r.rounds.push({ challenge, answers: [undefined, undefined] });
  }
  const c = r.rounds[p.index].challenge;
  if (c.scene != null) p.recent = [c.scene, ...p.recent].slice(0, 25);
  p.duration = (c.kind === "time" ? c.target + 15 : seconds[c.kind]) * 1000;
  p.deadline = Date.now() + p.duration;
  p.timer = setTimeout(() => submit(r, p, p.draft), p.duration);
}
function start(r) {
  publish();
  r.phase = "play";
  r.match++;
  r.limit = r.original;
  r.rounds = [];
  r.scores = [];
  r.pool = [];
  for (const p of r.players) {
    p.index = 0;
    p.done = false;
    p.ready = false;
    begin(r, p);
  }
  send(r);
}
function submit(r, p, a) {
  if (r.phase !== "play" || p.done) return;
  const entry = r.rounds[p.index];
  const { challenge, answers } = entry;
  answers[r.players.indexOf(p)] = a;
  if (!answers.includes(undefined)) {
    const result = answers.includes(null)
      ? { value: null, detail: "Time expired without two valid answers." }
      : evaluate(challenge, ...answers);
    const round = p.index + 1;
    r.scores.push({ m: challenge.m, ...result });
    for (const x of r.players)
      x.socket.emit("comparison", { round, challenge, answers, ...result });
  }
  if (
    !r.limit &&
    r.scores.length >= 3 &&
    r.scores.slice(-3).every((s) => s.value === null) &&
    r.rounds
      .slice(p.index - 2, p.index + 1)
      .every((v) => v.answers.every((a) => a === null))
  )
    r.limit = Math.max(...r.players.map((x) => x.index + 1));
  p.index++;
  begin(r, p);
  if (r.players.every((x) => x.done)) {
    r.phase = "result";
    publish();
    if (r.scores.filter((v) => v.value !== null).length >= 5)
      setImmediate(() => {
        try {
          queue.complete();
        } catch (e) {
          console.error(e.message);
        }
      });
  }
  send(r, answers.includes(undefined) ? p : null);
}
io.on("connection", (socket) => {
  publish();
  let room, player;
  const fail = (s) => socket.emit("problem", s);
  socket.on("roomLength", (code, reply) => {
    if (typeof reply !== "function") return;
    const target = rooms.get(code);
    reply(target?.phase === "lobby" ? target.limit : null);
  });
  socket.on("enter", (data) => {
    if (room || !data) return;
    const { name, code, type, recent, mode } = data;
    const online = mode !== undefined;
    if (
      online &&
      (code || !Number.isInteger(mode) || mode < -1 || mode >= modes.length)
    )
      return fail("Choose a game.");
    if (!Array.isArray(recent)) return fail("Invalid recent games.");
    if (
      !online &&
      (typeof name !== "string" || !name.trim() || name.length > 18)
    )
      return fail("Check your nickname.");
    if (online && waiting.has(mode)) {
      room = waiting.get(mode);
      waiting.delete(mode);
    } else if (code) {
      const r = rooms.get(code);
      if (!r || r.phase !== "lobby" || r.players.length !== 1)
        return fail(
          "Room unavailable. Check the code or ask for a fresh link.",
        );
      room = r;
    } else {
      if (!online && (!Number.isInteger(type) || counts[type] === undefined))
        return fail("Choose a game length.");
      const limit = online ? 10 : counts[type];
      let id;
      do {
        id = randomBytes(3).toString("hex").toUpperCase();
      } while (rooms.has(id));
      room = {
        code: id,
        players: [],
        limit,
        mode,
        original: limit,
        endless: !limit,
        match: 0,
        phase: online ? "search" : "lobby",
        round: 0,
        scores: [],
        pool: [],
      };
      rooms.set(id, room);
      if (online) waiting.set(mode, room);
    }
    player = {
      socket,
      index: 0,
      deadline: 0,
      name: online ? (room.players.length ? "Orange" : "Violet") : name.trim(),
      recent: recent.slice(0, 25).filter(Number.isInteger),
      ready: false,
      detach: () => {
        room = null;
      },
    };
    room.players.push(player);
    publish();
    if (room.players.length === 2) start(room);
    else send(room);
  });
  function active(match, round) {
    return (
      room?.phase === "play" &&
      room.match === match &&
      !player.done &&
      player.index + 1 === round &&
      Date.now() < player.deadline
    );
  }
  socket.on("draft", (match, round, a) => {
    if (active(match, round))
      player.draft = valid(room.rounds[player.index].challenge, a) ? a : null;
  });
  socket.on("answer", (match, round, a) => {
    if (active(match, round) && valid(room.rounds[player.index].challenge, a))
      submit(room, player, a);
  });
  socket.on("ready", (round) => {
    if (room?.phase !== "result" || round !== room.limit) return;
    player.ready = true;
    if (room.players.every((x) => x.ready)) start(room);
    else send(room);
  });
  socket.on("finish", () => {
    if (room?.phase !== "play" || room.limit) return;
    room.limit = Math.max(...room.players.map((p) => p.index + 1));
    send(room);
  });
  function leave() {
    if (!room) return;
    rooms.delete(room.code);
    if (waiting.get(room.mode) === room) waiting.delete(room.mode);
    publish();
    for (const p of room.players) clearTimeout(p.timer);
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
  socket.on("disconnect", () => {
    leave();
    publish();
  });
});
export { http, io, db };
http.listen(process.env.PORT || 3000, () => console.log("Twinly ready"));
